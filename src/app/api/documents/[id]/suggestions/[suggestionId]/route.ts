import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';

// PATCH /api/documents/[id]/suggestions/[suggestionId] - Accept or reject
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; suggestionId: string }> }
) {
  const { suggestionId } = await params;
  const supabase = createServerClient();
  const body = await request.json();
  const { status } = body;

  if (!['accepted', 'rejected'].includes(status)) {
    return NextResponse.json(
      { error: 'Status must be "accepted" or "rejected"' },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from('suggestions')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', suggestionId)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

// DELETE /api/documents/[id]/suggestions/[suggestionId]
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string; suggestionId: string }> }
) {
  const { suggestionId } = await params;
  const supabase = createServerClient();

  const { error } = await supabase
    .from('suggestions')
    .delete()
    .eq('id', suggestionId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
