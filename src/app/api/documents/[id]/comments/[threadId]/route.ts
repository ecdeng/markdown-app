import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';

// PATCH /api/documents/[id]/comments/[threadId] - Resolve/unresolve thread
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; threadId: string }> }
) {
  const { threadId } = await params;
  const supabase = createServerClient();
  const body = await request.json();
  const { is_resolved } = body;

  const updates: Record<string, unknown> = { is_resolved };
  if (is_resolved) {
    updates.resolved_at = new Date().toISOString();
  } else {
    updates.resolved_at = null;
  }

  const { data, error } = await supabase
    .from('comment_threads')
    .update(updates)
    .eq('id', threadId)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

// DELETE /api/documents/[id]/comments/[threadId]
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string; threadId: string }> }
) {
  const { threadId } = await params;
  const supabase = createServerClient();

  const { error } = await supabase
    .from('comment_threads')
    .delete()
    .eq('id', threadId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
