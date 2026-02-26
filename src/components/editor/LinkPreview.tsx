'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { Editor } from '@tiptap/react';
import { EditorMode } from './EditorToolbar';
import { Button } from '../ui/Button';

interface LinkPreviewProps {
  editor: Editor;
  mode: EditorMode;
  onEditLink: () => void;
}

export function LinkPreview({ editor, mode, onEditLink }: LinkPreviewProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const [href, setHref] = useState('');
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const updatePreview = () => {
      const { from, to } = editor.state.selection;

      // Only show for collapsed cursor (no range selection)
      if (from !== to) {
        setIsVisible(false);
        return;
      }

      // Check if cursor is inside a link
      if (!editor.isActive('link')) {
        setIsVisible(false);
        return;
      }

      const linkAttrs = editor.getAttributes('link');
      if (!linkAttrs.href) {
        setIsVisible(false);
        return;
      }

      setHref(linkAttrs.href);

      // Position below the link text
      const { view } = editor;
      const editorElement = view.dom.closest('.overflow-auto') || view.dom.parentElement;
      if (!editorElement) return;

      const editorRect = editorElement.getBoundingClientRect();
      const coords = view.coordsAtPos(from);

      const top = coords.bottom - editorRect.top + 5;
      const left = coords.left - editorRect.left;

      setPosition({ top, left });
      setIsVisible(true);
    };

    editor.on('selectionUpdate', updatePreview);
    return () => {
      editor.off('selectionUpdate', updatePreview);
    };
  }, [editor]);

  const preventFocusLoss = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
  }, []);

  const handleUnlink = useCallback(() => {
    editor.chain().focus().unsetLink().run();
    setIsVisible(false);
  }, [editor]);

  const handleEdit = useCallback(() => {
    onEditLink();
    setIsVisible(false);
  }, [onEditLink]);

  const truncatedHref = href.length > 40 ? href.slice(0, 40) + '...' : href;

  if (!isVisible) return null;

  return (
    <div
      ref={menuRef}
      onMouseDown={preventFocusLoss}
      className="absolute z-20 bg-background border border-border rounded-lg shadow-lg p-1.5 flex items-center gap-2 text-sm"
      style={{ top: position.top, left: position.left }}
    >
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-accent hover:underline truncate max-w-60 px-1"
        onMouseDown={(e) => e.stopPropagation()}
      >
        {truncatedHref}
      </a>
      {mode === 'edit' && (
        <>
          <div className="w-px h-4 bg-border" />
          <Button variant="ghost" size="sm" onClick={handleEdit}>
            Edit
          </Button>
          <Button variant="ghost" size="sm" onClick={handleUnlink}>
            Unlink
          </Button>
        </>
      )}
    </div>
  );
}
