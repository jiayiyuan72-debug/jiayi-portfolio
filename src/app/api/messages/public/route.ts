import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

// GET /api/messages/public — 留言墙公开列表（不含 IP、已读状态等内部字段）
export async function GET() {
  try {
    const { data, error } = await supabaseAdmin
      .from('visitor_messages')
      .select('id, nickname, message, created_at')
      .order('created_at', { ascending: false })
      .limit(120);

    if (error) throw error;

    return NextResponse.json(
      { data: data || [] },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error: any) {
    console.error('GET /api/messages/public error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
