import { DocumentList } from '@/components/documents/DocumentList';

export default function DocumentsPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-5xl mx-auto py-8 px-4">
        <DocumentList />
      </div>
    </div>
  );
}
