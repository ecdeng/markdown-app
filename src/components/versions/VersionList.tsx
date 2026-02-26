'use client';

import { useState } from 'react';
import { DocumentVersion } from '@/lib/types/database';
import { VersionDiff } from './VersionDiff';
import { Button } from '../ui/Button';

interface VersionListProps {
  versions: DocumentVersion[];
  currentContent: string;
  onRestore: (versionNumber: number) => void;
}

export function VersionList({ versions, currentContent, onRestore }: VersionListProps) {
  const [selectedVersion, setSelectedVersion] = useState<DocumentVersion | null>(null);
  const [showDiff, setShowDiff] = useState(false);

  if (versions.length === 0) {
    return (
      <div className="p-4 text-sm text-muted-foreground text-center">
        <p>No versions yet.</p>
        <p className="mt-1">Versions are created automatically as you edit.</p>
      </div>
    );
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="p-3 space-y-2">
      {showDiff && selectedVersion && (
        <div className="mb-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium">
              Comparing v{selectedVersion.version_number} with current
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowDiff(false)}
            >
              Close
            </Button>
          </div>
          <VersionDiff
            oldContent={selectedVersion.content}
            newContent={currentContent}
          />
          <div className="mt-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                onRestore(selectedVersion.version_number);
                setShowDiff(false);
              }}
            >
              Restore this version
            </Button>
          </div>
        </div>
      )}

      {versions.map((version) => (
        <div
          key={version.id}
          className="border border-border rounded-lg p-3 hover:border-muted-foreground transition-colors cursor-pointer"
          onClick={() => {
            setSelectedVersion(version);
            setShowDiff(true);
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Version {version.version_number}</span>
            <span className="text-xs text-muted-foreground">
              {formatDate(version.created_at)}
            </span>
          </div>
          <div className="text-xs text-muted-foreground mt-1 truncate">
            {version.title}
          </div>
        </div>
      ))}
    </div>
  );
}
