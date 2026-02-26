'use client';

import { useState, useRef, useCallback, useEffect } from 'react';

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

export function useAutoSave(
  saveFn: (content: string) => Promise<unknown>,
  delay: number = 1500
) {
  const [status, setStatus] = useState<SaveStatus>('idle');
  const lastSavedContentRef = useRef<string>('');
  const pendingContentRef = useRef<string | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const savingRef = useRef(false);

  const save = useCallback(
    async (content: string) => {
      if (savingRef.current) {
        pendingContentRef.current = content;
        return;
      }

      if (content === lastSavedContentRef.current) {
        return;
      }

      savingRef.current = true;
      setStatus('saving');

      try {
        await saveFn(content);
        lastSavedContentRef.current = content;
        setStatus('saved');

        // Check if there's a pending save
        if (pendingContentRef.current && pendingContentRef.current !== content) {
          const pending = pendingContentRef.current;
          pendingContentRef.current = null;
          savingRef.current = false;
          await save(pending);
          return;
        }
      } catch {
        setStatus('error');
      } finally {
        savingRef.current = false;
      }
    },
    [saveFn]
  );

  const debouncedSave = useCallback(
    (content: string) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      timeoutRef.current = setTimeout(() => {
        save(content);
      }, delay);
    },
    [save, delay]
  );

  const flushSave = useCallback(
    (content: string) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      if (content !== lastSavedContentRef.current) {
        save(content);
      }
    },
    [save]
  );

  const setInitialContent = useCallback((content: string) => {
    lastSavedContentRef.current = content;
  }, []);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return { status, debouncedSave, flushSave, setInitialContent };
}
