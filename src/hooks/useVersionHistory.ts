'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { DocumentVersion } from '@/lib/types/database';

export function useVersionHistory(documentId: string) {
  const [versions, setVersions] = useState<DocumentVersion[]>([]);
  const [loading, setLoading] = useState(true);
  const lastSnapshotTimeRef = useRef<number>(0);
  const lastSnapshotContentRef = useRef<string>('');

  const fetchVersions = useCallback(async () => {
    try {
      const res = await fetch(`/api/documents/${documentId}/versions`);
      if (res.ok) {
        const data = await res.json();
        setVersions(data);
      }
    } catch {
      // Silently fail
    } finally {
      setLoading(false);
    }
  }, [documentId]);

  useEffect(() => {
    fetchVersions();
  }, [fetchVersions]);

  const createVersion = useCallback(
    async (force: boolean = false) => {
      const res = await fetch(`/api/documents/${documentId}/versions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ force }),
      });
      if (res.ok) {
        const data = await res.json();
        if (!data.skipped) {
          setVersions((prev) => [data, ...prev]);
          lastSnapshotTimeRef.current = Date.now();
          return data;
        }
      }
      return null;
    },
    [documentId]
  );

  const restoreVersion = useCallback(
    async (versionNumber: number) => {
      const res = await fetch(`/api/documents/${documentId}/versions`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ version_number: versionNumber }),
      });
      if (res.ok) {
        await fetchVersions();
        return await res.json();
      }
      return null;
    },
    [documentId, fetchVersions]
  );

  // Auto-snapshot heuristic: >5 min since last snapshot AND >50 chars changed
  const maybeAutoSnapshot = useCallback(
    (currentContent: string) => {
      const now = Date.now();
      const timeSinceLastSnapshot = now - lastSnapshotTimeRef.current;
      const charDiff = Math.abs(currentContent.length - lastSnapshotContentRef.current.length);

      if (timeSinceLastSnapshot > 5 * 60 * 1000 && charDiff > 50) {
        lastSnapshotContentRef.current = currentContent;
        createVersion();
      }
    },
    [createVersion]
  );

  const setInitialContent = useCallback((content: string) => {
    lastSnapshotContentRef.current = content;
    lastSnapshotTimeRef.current = Date.now();
  }, []);

  return {
    versions,
    loading,
    createVersion,
    restoreVersion,
    maybeAutoSnapshot,
    setInitialContent,
    refetch: fetchVersions,
  };
}
