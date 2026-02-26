'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { Editor } from '@tiptap/react';
import { EditorMode } from './EditorToolbar';
import { Button } from '../ui/Button';

interface EditorBubbleMenuProps {
  editor: Editor;
  mode: EditorMode;
  onAddComment: () => void;
  onOpenLinkPopover: () => void;
  linkPopoverOpen: boolean;
}

export function EditorBubbleMenu({ editor, mode, onAddComment, onOpenLinkPopover, linkPopoverOpen }: EditorBubbleMenuProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const menuRef = useRef<HTMLDivElement>(null);
  const selectionRef = useRef<{ from: number; to: number }>({ from: 0, to: 0 });

  useEffect(() => {
    const updateMenu = () => {
      const { from, to } = editor.state.selection;
      if (from === to) {
        setIsVisible(false);
        return;
      }

      selectionRef.current = { from, to };

      const { view } = editor;
      const start = view.coordsAtPos(from);
      const end = view.coordsAtPos(to);

      const editorElement = view.dom.closest('.overflow-auto') || view.dom.parentElement;
      if (!editorElement) return;

      const editorRect = editorElement.getBoundingClientRect();
      const top = start.top - editorRect.top - 45;
      const left = (start.left + end.left) / 2 - editorRect.left;

      setPosition({ top, left });
      setIsVisible(true);
    };

    editor.on('selectionUpdate', updateMenu);

    return () => {
      editor.off('selectionUpdate', updateMenu);
    };
  }, [editor]);

  // Prevent mousedown on the menu from stealing focus from the editor
  const preventFocusLoss = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
  }, []);

  const handleBold = useCallback(() => {
    editor.chain().focus().toggleBold().run();
  }, [editor]);

  const handleItalic = useCallback(() => {
    editor.chain().focus().toggleItalic().run();
  }, [editor]);

  const handleStrike = useCallback(() => {
    editor.chain().focus().toggleStrike().run();
  }, [editor]);

  const handleComment = useCallback(() => {
    onAddComment();
    setIsVisible(false);
  }, [onAddComment]);

  if (!isVisible || linkPopoverOpen) return null;

  return (
    <div
      ref={menuRef}
      onMouseDown={preventFocusLoss}
      className="absolute z-20 bg-background border border-border rounded-lg shadow-lg p-1 flex items-center gap-1"
      style={{ top: position.top, left: position.left, transform: 'translateX(-50%)' }}
    >
      <Button
        variant="ghost"
        size="sm"
        onClick={handleBold}
        className={editor.isActive('bold') ? 'bg-muted' : ''}
      >
        B
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={handleItalic}
        className={editor.isActive('italic') ? 'bg-muted' : ''}
      >
        I
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={handleStrike}
        className={editor.isActive('strike') ? 'bg-muted' : ''}
      >
        S
      </Button>
      {mode === 'edit' && (
        <Button
          variant="ghost"
          size="sm"
          onClick={onOpenLinkPopover}
          className={editor.isActive('link') ? 'bg-muted' : ''}
        >
          Link
        </Button>
      )}
      <div className="w-px h-5 bg-border mx-1" />
      <Button variant="ghost" size="sm" onClick={handleComment}>
        Comment
      </Button>
    </div>
  );
}
