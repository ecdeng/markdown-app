'use client';

import { diffLines } from 'diff';
import { clsx } from 'clsx';

interface VersionDiffProps {
  oldContent: string;
  newContent: string;
}

export function VersionDiff({ oldContent, newContent }: VersionDiffProps) {
  const changes = diffLines(oldContent, newContent);

  return (
    <div className="border border-border rounded-md overflow-hidden text-xs font-mono">
      <div className="max-h-64 overflow-y-auto">
        {changes.map((change, i) => (
          <div
            key={i}
            className={clsx(
              'px-3 py-0.5 whitespace-pre-wrap',
              change.added && 'bg-suggestion-insert/40 text-green-800',
              change.removed && 'bg-suggestion-delete/40 text-red-800',
              !change.added && !change.removed && 'text-muted-foreground'
            )}
          >
            <span className="select-none mr-2 text-muted-foreground">
              {change.added ? '+' : change.removed ? '-' : ' '}
            </span>
            {change.value}
          </div>
        ))}
      </div>
    </div>
  );
}
