import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';

// GET /api/documents/[id]/versions
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = createServerClient();
  const { data, error } = await supabase
    .from('document_versions')
    .select('*')
    .eq('document_id', id)
    .order('version_number', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

// POST /api/documents/[id]/versions - Create a version snapshot
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = createServerClient();

  // Get current document
  const { data: doc, error: docError } = await supabase
    .from('documents')
    .select('content, title')
    .eq('id', id)
    .single();

  if (docError || !doc) {
    return NextResponse.json({ error: 'Document not found' }, { status: 404 });
  }

  // Get next version number
  const { data: latest } = await supabase
    .from('document_versions')
    .select('version_number')
    .eq('document_id', id)
    .order('version_number', { ascending: false })
    .limit(1)
    .single();

  const nextVersion = (latest?.version_number || 0) + 1;

  // Check if content has actually changed since last version
  const body = await request.json().catch(() => ({}));
  const forceCreate = body.force === true;

  if (!forceCreate && latest) {
    const { data: lastVersion } = await supabase
      .from('document_versions')
      .select('content')
      .eq('document_id', id)
      .eq('version_number', latest.version_number)
      .single();

    if (lastVersion && lastVersion.content === doc.content) {
      return NextResponse.json(
        { message: 'No changes since last version', skipped: true },
        { status: 200 }
      );
    }
  }

  const { data, error } = await supabase
    .from('document_versions')
    .insert({
      document_id: id,
      content: doc.content,
      title: doc.title,
      version_number: nextVersion,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data, { status: 201 });
}

// PATCH /api/documents/[id]/versions - Restore a version
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = createServerClient();
  const body = await request.json();
  const { version_number } = body;

  // Get the version to restore
  const { data: version, error: vError } = await supabase
    .from('document_versions')
    .select('content, title')
    .eq('document_id', id)
    .eq('version_number', version_number)
    .single();

  if (vError || !version) {
    return NextResponse.json({ error: 'Version not found' }, { status: 404 });
  }

  // First, snapshot current state
  const { data: doc } = await supabase
    .from('documents')
    .select('content, title')
    .eq('id', id)
    .single();

  if (doc) {
    const { data: latest } = await supabase
      .from('document_versions')
      .select('version_number')
      .eq('document_id', id)
      .order('version_number', { ascending: false })
      .limit(1)
      .single();

    const nextVersion = (latest?.version_number || 0) + 1;

    await supabase.from('document_versions').insert({
      document_id: id,
      content: doc.content,
      title: doc.title,
      version_number: nextVersion,
    });
  }

  // Now restore
  const { data, error } = await supabase
    .from('documents')
    .update({
      content: version.content,
      title: version.title,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}
