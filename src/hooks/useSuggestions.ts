'use client';

import { useState, useEffect, useCallback } from 'react';
import { Suggestion } from '@/lib/types/database';

export function useSuggestions(documentId: string) {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchSuggestions = useCallback(async () => {
    try {
      const res = await fetch(`/api/documents/${documentId}/suggestions`);
      if (res.ok) {
        const data = await res.json();
        setSuggestions(data);
      }
    } catch {
      // Silently fail
    } finally {
      setLoading(false);
    }
  }, [documentId]);

  useEffect(() => {
    fetchSuggestions();
  }, [fetchSuggestions]);

  const createSuggestion = useCallback(
    async (authorName: string, originalText: string, suggestedText: string) => {
      const res = await fetch(`/api/documents/${documentId}/suggestions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          author_name: authorName,
          original_text: originalText,
          suggested_text: suggestedText,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setSuggestions((prev) => [...prev, data]);
        return data;
      }
      return null;
    },
    [documentId]
  );

  const updateSuggestionStatus = useCallback(
    async (suggestionId: string, status: 'accepted' | 'rejected') => {
      const res = await fetch(
        `/api/documents/${documentId}/suggestions/${suggestionId}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status }),
        }
      );
      if (res.ok) {
        const updated = await res.json();
        setSuggestions((prev) =>
          prev.map((s) => (s.id === suggestionId ? updated : s))
        );
        return updated;
      }
      return null;
    },
    [documentId]
  );

  const pendingSuggestions = suggestions.filter((s) => s.status === 'pending');

  return {
    suggestions,
    pendingSuggestions,
    loading,
    createSuggestion,
    updateSuggestionStatus,
    refetch: fetchSuggestions,
  };
}
