'use client';

import { Suggestion } from '@/lib/types/database';
import { SuggestionCard } from './SuggestionCard';

interface SuggestionSidebarProps {
  suggestions: Suggestion[];
  onAccept: (id: string) => void;
  onReject: (id: string) => void;
}

export function SuggestionSidebar({ suggestions, onAccept, onReject }: SuggestionSidebarProps) {
  const pending = suggestions.filter((s) => s.status === 'pending');
  const resolved = suggestions.filter((s) => s.status !== 'pending');

  if (suggestions.length === 0) {
    return (
      <div className="p-4 text-sm text-muted-foreground text-center">
        <p>No suggestions yet.</p>
        <p className="mt-1">Switch to &ldquo;Suggesting&rdquo; mode to propose changes.</p>
      </div>
    );
  }

  return (
    <div className="p-3 space-y-2">
      {pending.length > 0 && (
        <>
          <div className="text-xs text-muted-foreground font-medium pb-1">
            Pending ({pending.length})
          </div>
          {pending.map((s) => (
            <SuggestionCard
              key={s.id}
              suggestion={s}
              onAccept={() => onAccept(s.id)}
              onReject={() => onReject(s.id)}
            />
          ))}
        </>
      )}
      {resolved.length > 0 && (
        <>
          <div className="text-xs text-muted-foreground font-medium pt-3 pb-1">
            Resolved ({resolved.length})
          </div>
          {resolved.map((s) => (
            <SuggestionCard
              key={s.id}
              suggestion={s}
              onAccept={() => {}}
              onReject={() => {}}
            />
          ))}
        </>
      )}
    </div>
  );
}
