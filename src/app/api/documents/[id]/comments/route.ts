import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';

// GET /api/documents/[id]/comments - Get all comment threads with replies
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = createServerClient();

  const { data: threads, error: threadsError } = await supabase
    .from('comment_threads')
    .select('*')
    .eq('document_id', id)
    .order('created_at', { ascending: true });

  if (threadsError) {
    return NextResponse.json({ error: threadsError.message }, { status: 500 });
  }

  // Fetch comments for all threads
  const threadIds = (threads || []).map((t) => t.id);
  let comments: Array<Record<string, unknown>> = [];

  if (threadIds.length > 0) {
    const { data: commentsData, error: commentsError } = await supabase
      .from('comments')
      .select('*')
      .in('thread_id', threadIds)
      .order('created_at', { ascending: true });

    if (commentsError) {
      return NextResponse.json({ error: commentsError.message }, { status: 500 });
    }
    comments = commentsData || [];
  }

  // Group comments by thread
  const threadsWithComments = (threads || []).map((thread) => ({
    ...thread,
    comments: comments.filter((c) => c.thread_id === thread.id),
  }));

  return NextResponse.json(threadsWithComments);
}

// POST /api/documents/[id]/comments - Create a new comment thread
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = createServerClient();
  const body = await request.json();
  const { quoted_text, author_name, body: commentBody } = body;

  // Create thread
  const { data: thread, error: threadError } = await supabase
    .from('comment_threads')
    .insert({ document_id: id, quoted_text: quoted_text || '' })
    .select()
    .single();

  if (threadError || !thread) {
    return NextResponse.json({ error: threadError?.message || 'Failed to create thread' }, { status: 500 });
  }

  // Create first comment in thread
  const { data: comment, error: commentError } = await supabase
    .from('comments')
    .insert({
      thread_id: thread.id,
      author_name: author_name || 'Anonymous',
      body: commentBody,
    })
    .select()
    .single();

  if (commentError) {
    return NextResponse.json({ error: commentError.message }, { status: 500 });
  }

  return NextResponse.json({ ...thread, comments: [comment] }, { status: 201 });
}
