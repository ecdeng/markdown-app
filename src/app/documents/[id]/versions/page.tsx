import { redirect } from 'next/navigation';

export default async function VersionsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  // Versions are shown in the sidebar of the editor
  redirect(`/documents/${id}`);
}
