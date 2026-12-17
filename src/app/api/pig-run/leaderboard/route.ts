import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

const BUCKET = 'portfolio-media';
const PATH = 'scores/pig-run.json';
const MAX_SCORES = 5;

type Score = {
  id: string;
  nickname: string;
  ms: number;
  created_at: string;
};

function nickKey(nickname: string) {
  return nickname.trim().toLowerCase();
}

function validScores(scores: unknown): Score[] {
  if (!Array.isArray(scores)) return [];
  return scores.filter((score): score is Score =>
    score && typeof score.nickname === 'string' && Number.isFinite(score.ms) &&
    typeof score.id === 'string' && typeof score.created_at === 'string'
  );
}

/** 每位玩家只保留一条成绩：取最快的一次，成绩相同取更早的一次 */
function dedupe(scores: Score[]) {
  const best = new Map<string, Score>();
  for (const score of scores) {
    const key = nickKey(score.nickname);
    if (!key) continue;
    const current = best.get(key);
    if (!current || score.ms < current.ms ||
      (score.ms === current.ms && score.created_at < current.created_at)) {
      best.set(key, score);
    }
  }
  return [...best.values()];
}

function sortedTop(scores: Score[]) {
  return dedupe(scores)
    .sort((a, b) => a.ms - b.ms || a.created_at.localeCompare(b.created_at))
    .slice(0, MAX_SCORES);
}

async function readScores(): Promise<Score[]> {
  const { data, error } = await supabaseAdmin.storage.from(BUCKET).download(PATH);
  if (error) {
    if (error.message.toLowerCase().includes('not found')) return [];
    throw error;
  }
  return validScores(JSON.parse(await data.text()));
}

async function writeScores(scores: Score[]) {
  const { error } = await supabaseAdmin.storage.from(BUCKET).upload(
    PATH,
    Buffer.from(JSON.stringify(scores)),
    { contentType: 'application/json', upsert: true, cacheControl: '0' }
  );
  if (error) throw error;
}

export async function GET() {
  try {
    const scores = sortedTop(await readScores());
    return NextResponse.json(
      { data: scores },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error: any) {
    console.error('GET /api/pig-run/leaderboard error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const nickname = String(body.nickname || '').trim();
    const ms = Math.round(Number(body.ms));
    if (!nickname || nickname.length > 12) {
      return NextResponse.json({ error: '昵称需要是 1–12 个字符' }, { status: 400 });
    }
    if (!Number.isFinite(ms) || ms < 5000 || ms > 120000) {
      return NextResponse.json({ error: '成绩时间无效' }, { status: 400 });
    }

    // 原始记录全部保留，只在展示时按昵称取最快的一条，绝不覆盖旧成绩
    const raw = await readScores();
    const all = dedupe(raw);
    const key = nickKey(nickname);
    const existingIndex = all.findIndex((score) => nickKey(score.nickname) === key);
    const existing = existingIndex >= 0 ? all[existingIndex] : null;

    if (existing && existing.ms <= ms) {
      const scores = sortedTop(all);
      const rank = scores.findIndex((score) => score.id === existing.id) + 1;
      return NextResponse.json({
        data: scores,
        rank: rank || null,
        updated: false,
        bestMs: existing.ms,
      });
    }

    const entry: Score = {
      id: crypto.randomUUID(),
      nickname,
      ms,
      created_at: new Date().toISOString(),
    };
    raw.push(entry);

    // 保留最近 500 条历史成绩，排行榜只展示每人最快的一条
    await writeScores(raw.slice(-500));
    const scores = sortedTop(raw);
    const rank = scores.findIndex((score) => score.id === entry.id) + 1;
    return NextResponse.json(
      { data: scores, rank: rank || null, updated: true, bestMs: ms },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('POST /api/pig-run/leaderboard error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
