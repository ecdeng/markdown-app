'use client';

import { CommentThreadWithComments } from '@/lib/types/database';
import { CommentReplyForm } from './CommentReplyForm';
import { Button } from '../ui/Button';
import { clsx } from 'clsx';

interface CommentThreadProps {
  thread: CommentThreadWithComments;
  isActive: boolean;
  onSelect: () => void;
  onReply: (body: string) => void;
  onResolve: () => void;
  onDelete: () => void;
}

export function CommentThread({
  thread,
  isActive,
  onSelect,
  onReply,
  onResolve,
  onDelete,
}: CommentThreadProps) {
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
      onClick={onSelect}
      className={clsx(
        'border rounded-lg p-3 cursor-pointer transition-colors',
        isActive ? 'border-accent bg-accent-light/30' : 'border-border hover:border-muted-foreground',
        thread.is_resolved && 'opacity-60'
      )}
    >
      {/* Quoted text */}
      {thread.quoted_text && (
        <div className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded mb-2 italic border-l-2 border-warning">
          &ldquo;{thread.quoted_text}&rdquo;
        </div>
      )}

      {/* Comments */}
      <div className="space-y-2">
        {thread.comments.map((comment) => (
          <div key={comment.id}>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold">{comment.author_name}</span>
              <span className="text-xs text-muted-foreground">
                {formatDate(comment.created_at)}
              </span>
            </div>
            <p className="text-sm mt-0.5">{comment.body}</p>
          </div>
        ))}
      </div>

      {/* Actions and reply form */}
      {isActive && (
        <div className="mt-3 space-y-2" onClick={(e) => e.stopPropagation()}>
          <CommentReplyForm onSubmit={onReply} />
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={onResolve}
            >
              {thread.is_resolved ? 'Reopen' : 'Resolve'}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-destructive"
              onClick={onDelete}
            >
              Delete
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
