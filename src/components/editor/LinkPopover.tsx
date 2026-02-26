'use client';

import { useState, useEffect, useRef, useCallback, useLayoutEffect } from 'react';
import { Editor } from '@tiptap/react';
import { Button } from '../ui/Button';

interface LinkPopoverProps {
  editor: Editor;
  position: { top: number; left: number };
  initialUrl: string;
  onClose: () => void;
}

function normalizeUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^mailto:/i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function LinkPopover({ editor, position, initialUrl, onClose }: LinkPopoverProps) {
  const [url, setUrl] = useState(initialUrl);
  const inputRef = useRef<HTMLInputElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const [clampedLeft, setClampedLeft] = useState(position.left);

  useLayoutEffect(() => {
    const el = popoverRef.current;
    const container = el?.parentElement;
    if (!el || !container) return;

    const popoverWidth = el.offsetWidth;
    const containerWidth = container.clientWidth;
    const padding = 8;

    // Center on the selection position, then clamp within container
    let left = position.left - popoverWidth / 2;
    left = Math.max(padding, Math.min(left, containerWidth - popoverWidth - padding));
    setClampedLeft(left);
  }, [position.left]);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  const applyLink = useCallback(() => {
    const normalized = normalizeUrl(url);
    if (!normalized) {
      // Empty URL — remove link
      editor.chain().focus().unsetLink().run();
    } else {
      editor.chain().focus().setLink({ href: normalized }).run();
    }
    onClose();
  }, [editor, url, onClose]);

  const removeLink = useCallback(() => {
    editor.chain().focus().unsetLink().run();
    onClose();
  }, [editor, onClose]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        applyLink();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        editor.commands.focus();
        onClose();
      }
    },
    [applyLink, editor, onClose]
  );

  const preventFocusLoss = useCallback((e: React.MouseEvent) => {
    // Don't prevent default on the input itself
    if ((e.target as HTMLElement).tagName === 'INPUT') return;
    e.preventDefault();
  }, []);

  const hasExistingLink = !!initialUrl;

  return (
    <div
      ref={popoverRef}
      onMouseDown={preventFocusLoss}
      className="absolute z-30 bg-background border border-border rounded-lg shadow-lg p-2 flex items-center gap-2"
      style={{ top: position.top, left: clampedLeft }}
    >
      <input
        ref={inputRef}
        type="text"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Enter URL..."
        className="h-8 px-2 text-sm border border-border rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-accent w-60"
      />
      <Button variant="default" size="sm" onClick={applyLink}>
        Apply
      </Button>
      {hasExistingLink && (
        <Button variant="ghost" size="sm" onClick={removeLink}>
          Unlink
        </Button>
      )}
    </div>
  );
}
