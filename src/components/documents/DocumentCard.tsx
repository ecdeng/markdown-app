'use client';

import Link from 'next/link';

interface DocumentCardProps {
  id: string;
  title: string;
  updatedAt: string;
  onDelete: (id: string) => void;
}

export function DocumentCard({ id, title, updatedAt, onDelete }: DocumentCardProps) {
  const formattedDate = new Date(updatedAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="group border border-border rounded-lg p-4 hover:shadow-md transition-shadow bg-background">
      <Link href={`/documents/${id}`} className="block">
        <h3 className="font-medium text-foreground truncate">{title}</h3>
        <p className="text-xs text-muted-foreground mt-1">{formattedDate}</p>
      </Link>
      <div className="mt-3 flex justify-end opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={(e) => {
            e.preventDefault();
            if (confirm('Delete this document?')) {
              onDelete(id);
            }
          }}
          className="text-xs text-destructive hover:underline"
        >
          Delete
        </button>
      </div>
    </div>
  );
}
