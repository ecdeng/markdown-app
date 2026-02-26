import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';

// POST /api/documents/[id]/comments/[threadId]/replies - Add a reply
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; threadId: string }> }
) {
  const { threadId } = await params;
  const supabase = createServerClient();
  const body = await request.json();
  const { author_name, body: replyBody } = body;

  const { data, error } = await supabase
    .from('comments')
    .insert({
      thread_id: threadId,
      author_name: author_name || 'Anonymous',
      body: replyBody,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data, { status: 201 });
}
