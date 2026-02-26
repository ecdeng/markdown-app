'use client';

import { useState, useEffect, useCallback } from 'react';
import { CommentThreadWithComments } from '@/lib/types/database';

export function useComments(documentId: string) {
  const [threads, setThreads] = useState<CommentThreadWithComments[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);

  const fetchThreads = useCallback(async () => {
    try {
      const res = await fetch(`/api/documents/${documentId}/comments`);
      if (res.ok) {
        const data = await res.json();
        setThreads(data);
      }
    } catch {
      // Silently fail for now
    } finally {
      setLoading(false);
    }
  }, [documentId]);

  useEffect(() => {
    fetchThreads();
  }, [fetchThreads]);

  const createThread = useCallback(
    async (quotedText: string, authorName: string, body: string) => {
      const res = await fetch(`/api/documents/${documentId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quoted_text: quotedText, author_name: authorName, body }),
      });
      if (res.ok) {
        const newThread = await res.json();
        setThreads((prev) => [...prev, newThread]);
        return newThread;
      }
      return null;
    },
    [documentId]
  );

  const addReply = useCallback(
    async (threadId: string, authorName: string, body: string) => {
      const res = await fetch(
        `/api/documents/${documentId}/comments/${threadId}/replies`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ author_name: authorName, body }),
        }
      );
      if (res.ok) {
        const reply = await res.json();
        setThreads((prev) =>
          prev.map((t) =>
            t.id === threadId ? { ...t, comments: [...t.comments, reply] } : t
          )
        );
        return reply;
      }
      return null;
    },
    [documentId]
  );

  const resolveThread = useCallback(
    async (threadId: string, isResolved: boolean) => {
      const res = await fetch(
        `/api/documents/${documentId}/comments/${threadId}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ is_resolved: isResolved }),
        }
      );
      if (res.ok) {
        const updated = await res.json();
        setThreads((prev) =>
          prev.map((t) =>
            t.id === threadId
              ? { ...t, is_resolved: updated.is_resolved, resolved_at: updated.resolved_at }
              : t
          )
        );
      }
    },
    [documentId]
  );

  const deleteThread = useCallback(
    async (threadId: string) => {
      const res = await fetch(
        `/api/documents/${documentId}/comments/${threadId}`,
        { method: 'DELETE' }
      );
      if (res.ok) {
        setThreads((prev) => prev.filter((t) => t.id !== threadId));
        if (activeThreadId === threadId) {
          setActiveThreadId(null);
        }
      }
    },
    [documentId, activeThreadId]
  );

  return {
    threads,
    loading,
    activeThreadId,
    setActiveThreadId,
    createThread,
    addReply,
    resolveThread,
    deleteThread,
    refetch: fetchThreads,
  };
}
