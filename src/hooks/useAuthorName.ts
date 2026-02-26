'use client';

import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'markdown-editor-author-name';

export function useAuthorName() {
  const [authorName, setAuthorName] = useState<string>('');
  const [isPromptOpen, setIsPromptOpen] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      setAuthorName(stored);
    } else {
      setIsPromptOpen(true);
    }
  }, []);

  const saveAuthorName = useCallback((name: string) => {
    const trimmed = name.trim() || 'Anonymous';
    localStorage.setItem(STORAGE_KEY, trimmed);
    setAuthorName(trimmed);
    setIsPromptOpen(false);
  }, []);

  return { authorName, isPromptOpen, setIsPromptOpen, saveAuthorName };
}
