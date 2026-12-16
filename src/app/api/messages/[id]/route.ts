import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { getSession, requireAdmin } from '@/lib/session';

async function isOwner(request: NextRequest, id: string, body: any) {
  const { data, error } = await supabaseAdmin
    .from('visitor_messages')
    .select('id, nickname, visitor_ip')
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  if (!data) return false;

  const ownerToken = String(body.ownerToken || '');
  const storedValue = String(data.visitor_ip || '');
  if (ownerToken && storedValue === `owner:${ownerToken}`) return true;

  // 旧留言没有所有者令牌，仅允许同昵称且提交网络一致的用户管理
  const requestIp = String(request.headers.get('x-forwarded-for') || '').split(',')[0].trim();
  const storedIp = storedValue.split(',')[0].trim();
  return !storedValue.startsWith('owner:') && !!requestIp && requestIp === storedIp &&
    data.nickname === String(body.nickname || '').trim();
}

function errorResponse(error: any) {
  const status = error.message === 'Unauthorized' ? 401 : error.message === 'Forbidden' ? 403 : 500;
  return NextResponse.json({ error: error.message }, { status });
}

// PUT /api/messages/[id] — 管理员标记已读
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await params;
    const body = await request.json();
    const { data, error } = await supabaseAdmin
      .from('visitor_messages')
      .update({ is_read: body.is_read })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return NextResponse.json({ data });
  } catch (error: any) {
    console.error('PUT /api/messages/[id] error:', error);
    return errorResponse(error);
  }
}

// PATCH /api/messages/[id] — 留言所有者编辑内容
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const message = String(body.message || '').trim();
    if (!message) return NextResponse.json({ error: '留言不能为空' }, { status: 400 });
    if (message.length > 200) return NextResponse.json({ error: '留言不超过200个字符' }, { status: 400 });
    if (!(await isOwner(request, id, body))) {
      return NextResponse.json({ error: '只能编辑自己提交的留言' }, { status: 403 });
    }
    const { data, error } = await supabaseAdmin
      .from('visitor_messages')
      .update({ message })
      .eq('id', id)
      .select('id, nickname, message, created_at')
      .single();
    if (error) throw error;
    return NextResponse.json({ data });
  } catch (error: any) {
    console.error('PATCH /api/messages/[id] error:', error);
    return errorResponse(error);
  }
}

// DELETE /api/messages/[id] — 管理员或留言所有者删除
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json().catch(() => ({}));
    const session = await getSession();
    if (!session.isAdmin && !(await isOwner(request, id, body))) {
      return NextResponse.json({ error: '只能删除自己提交的留言' }, { status: 403 });
    }
    const { error } = await supabaseAdmin
      .from('visitor_messages')
      .delete()
      .eq('id', id);
    if (error) throw error;
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('DELETE /api/messages/[id] error:', error);
    return errorResponse(error);
  }
}
