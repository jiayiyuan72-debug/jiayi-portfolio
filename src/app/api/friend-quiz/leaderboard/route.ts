import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

const BUCKET = 'portfolio-media';
const PATH = 'scores/friend-quiz.json';
const MAX_SCORES = 200;

type QuizScore = {
  id: string;
  nickname: string;
  score: number;
  created_at: string;
};

function nickKey(nickname: string) {
  return nickname.trim().toLowerCase();
}

function validScores(scores: unknown): QuizScore[] {
  if (!Array.isArray(scores)) return [];
  return scores.filter((score): score is QuizScore =>
    score && typeof score.id === 'string' && typeof score.nickname === 'string' &&
    Number.isFinite(score.score) && typeof score.created_at === 'string'
  );
}

/** 每人只记录第一次成绩，之后的成绩不覆盖 */
function dedupe(scores: QuizScore[]) {
  const first = new Map<string, QuizScore>();
  for (const score of scores) {
    const key = nickKey(score.nickname);
    if (!key) continue;
    const current = first.get(key);
    if (!current || score.created_at < current.created_at) first.set(key, score);
  }
  return [...first.values()];
}

function sortedTop(scores: QuizScore[]) {
  return dedupe(scores)
    .sort((a, b) => b.score - a.score || a.created_at.localeCompare(b.created_at))
    .slice(0, MAX_SCORES);
}

async function readScores(): Promise<QuizScore[]> {
  const { data, error } = await supabaseAdmin.storage.from(BUCKET).download(PATH);
  if (error) {
    if (error.message.toLowerCase().includes('not found')) return [];
    throw error;
  }
  return validScores(JSON.parse(await data.text()));
}

async function writeScores(scores: QuizScore[]) {
  const { error } = await supabaseAdmin.storage.from(BUCKET).upload(
    PATH,
    Buffer.from(JSON.stringify(scores)),
    { contentType: 'application/json', upsert: true, cacheControl: '0' }
  );
  if (error) throw error;
}

export async function GET() {
  try {
    return NextResponse.json(
      { data: sortedTop(await readScores()) },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error: any) {
    console.error('GET /api/friend-quiz/leaderboard error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const nickname = String(body.nickname || '').trim();
    const score = Math.round(Number(body.score));
    if (!nickname || nickname.length > 12) {
      return NextResponse.json({ error: '昵称需要是 1–12 个字符' }, { status: 400 });
    }
    if (!Number.isFinite(score) || score < 0 || score > 100 || score % 20 !== 0) {
      return NextResponse.json({ error: '默契度数据无效' }, { status: 400 });
    }

    const all = dedupe(await readScores());
    const key = nickKey(nickname);
    const existing = all.find((item) => nickKey(item.nickname) === key);
    if (existing) {
      const scores = sortedTop(all);
      const rank = scores.findIndex((item) => item.id === existing.id) + 1;
      return NextResponse.json({
        data: scores,
        rank: rank || null,
        first: false,
        mine: existing,
      });
    }

    const entry: QuizScore = {
      id: crypto.randomUUID(),
      nickname,
      score,
      created_at: new Date().toISOString(),
    };
    all.push(entry);
    await writeScores(all);
    const scores = sortedTop(all);
    const rank = scores.findIndex((item) => item.id === entry.id) + 1;
    return NextResponse.json(
      { data: scores, rank: rank || null, first: true, mine: entry },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('POST /api/friend-quiz/leaderboard error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
