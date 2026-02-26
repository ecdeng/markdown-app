'use client';

import { useState, useEffect, useCallback } from 'react';
import { Document } from '@/lib/types/database';

export function useDocument(id: string) {
  const [document, setDocument] = useState<Document | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDocument = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/documents/${id}`);
      if (!res.ok) {
        throw new Error('Failed to fetch document');
      }
      const data = await res.json();
      setDocument(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDocument();
  }, [fetchDocument]);

  const updateDocument = useCallback(
    async (updates: { title?: string; content?: string }) => {
      if (!document) return null;
      try {
        const res = await fetch(`/api/documents/${id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...updates,
            expected_updated_at: document.updated_at,
          }),
        });

        if (res.status === 409) {
          setError('Document was modified by another user. Please reload.');
          return null;
        }

        if (!res.ok) {
          throw new Error('Failed to save document');
        }

        const data = await res.json();
        setDocument(data);
        setError(null);
        return data;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
        return null;
      }
    },
    [id, document]
  );

  return { document, loading, error, updateDocument, refetch: fetchDocument };
}
