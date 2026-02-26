'use client';

import { Suggestion } from '@/lib/types/database';
import { Button } from '../ui/Button';
import { clsx } from 'clsx';

interface SuggestionCardProps {
  suggestion: Suggestion;
  onAccept: () => void;
  onReject: () => void;
}

export function SuggestionCard({ suggestion, onAccept, onReject }: SuggestionCardProps) {
  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div
      className={clsx(
        'border rounded-lg p-3',
        suggestion.status === 'pending' ? 'border-border' : 'border-border opacity-60'
      )}
    >
      <div className="flex items-center gap-2 mb-2">
        <span className="text-xs font-semibold">{suggestion.author_name}</span>
        <span className="text-xs text-muted-foreground">
          {formatDate(suggestion.created_at)}
        </span>
        {suggestion.status !== 'pending' && (
          <span
            className={clsx(
              'text-xs px-1.5 py-0.5 rounded',
              suggestion.status === 'accepted'
                ? 'bg-success/20 text-success'
                : 'bg-destructive/20 text-destructive'
            )}
          >
            {suggestion.status}
          </span>
        )}
      </div>

      <div className="text-sm space-y-1">
        {suggestion.original_text && (
          <div className="bg-suggestion-delete/30 px-2 py-1 rounded line-through text-red-700">
            {suggestion.original_text}
          </div>
        )}
        {suggestion.suggested_text && (
          <div className="bg-suggestion-insert/30 px-2 py-1 rounded text-green-700">
            {suggestion.suggested_text}
          </div>
        )}
      </div>

      {suggestion.status === 'pending' && (
        <div className="flex gap-2 mt-2">
          <Button size="sm" onClick={onAccept}>
            Accept
          </Button>
          <Button variant="outline" size="sm" onClick={onReject}>
            Reject
          </Button>
        </div>
      )}
    </div>
  );
}
