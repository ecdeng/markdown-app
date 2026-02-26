import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';

// GET /api/documents - List all documents
export async function GET() {
  const supabase = createServerClient();
  const { data, error } = await supabase
    .from('documents')
    .select('id, title, created_at, updated_at')
    .order('updated_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

// POST /api/documents - Create a new document
export async function POST(request: NextRequest) {
  const supabase = createServerClient();
  const body = await request.json().catch(() => ({}));
  const title = body.title || 'Untitled Document';
  const content = body.content || '';

  const { data, error } = await supabase
    .from('documents')
    .insert({ title, content })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data, { status: 201 });
}
