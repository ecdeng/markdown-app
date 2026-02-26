'use client';

import { CommentThreadWithComments } from '@/lib/types/database';
import { CommentThread } from './CommentThread';

interface CommentSidebarProps {
  threads: CommentThreadWithComments[];
  activeThreadId: string | null;
  onSelectThread: (id: string | null) => void;
  onReply: (threadId: string, body: string) => void;
  onResolve: (threadId: string, isResolved: boolean) => void;
  onDelete: (threadId: string) => void;
}

export function CommentSidebar({
  threads,
  activeThreadId,
  onSelectThread,
  onReply,
  onResolve,
  onDelete,
}: CommentSidebarProps) {
  const unresolvedThreads = threads.filter((t) => !t.is_resolved);
  const resolvedThreads = threads.filter((t) => t.is_resolved);

  if (threads.length === 0) {
    return (
      <div className="p-4 text-sm text-muted-foreground text-center">
        <p>No comments yet.</p>
        <p className="mt-1">Select text and click &ldquo;Comment&rdquo; to start a discussion.</p>
      </div>
    );
  }

  return (
    <div className="p-3 space-y-2">
      {unresolvedThreads.map((thread) => (
        <CommentThread
          key={thread.id}
          thread={thread}
          isActive={activeThreadId === thread.id}
          onSelect={() => onSelectThread(activeThreadId === thread.id ? null : thread.id)}
          onReply={(body) => onReply(thread.id, body)}
          onResolve={() => onResolve(thread.id, !thread.is_resolved)}
          onDelete={() => onDelete(thread.id)}
        />
      ))}
      {resolvedThreads.length > 0 && (
        <>
          <div className="text-xs text-muted-foreground font-medium pt-3 pb-1">
            Resolved ({resolvedThreads.length})
          </div>
          {resolvedThreads.map((thread) => (
            <CommentThread
              key={thread.id}
              thread={thread}
              isActive={activeThreadId === thread.id}
              onSelect={() => onSelectThread(activeThreadId === thread.id ? null : thread.id)}
              onReply={(body) => onReply(thread.id, body)}
              onResolve={() => onResolve(thread.id, !thread.is_resolved)}
              onDelete={() => onDelete(thread.id)}
            />
          ))}
        </>
      )}
    </div>
  );
}
