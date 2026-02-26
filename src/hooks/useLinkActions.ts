'use client';

import { useState, useCallback } from 'react';
import { Editor } from '@tiptap/react';

interface LinkPopoverState {
  isPopoverOpen: boolean;
  popoverPosition: { top: number; left: number };
  initialUrl: string;
}

export function useLinkActions(editor: Editor | null) {
  const [state, setState] = useState<LinkPopoverState>({
    isPopoverOpen: false,
    popoverPosition: { top: 0, left: 0 },
    initialUrl: '',
  });

  const openLinkPopover = useCallback(() => {
    if (!editor) return;

    const { view } = editor;
    const { from, to } = editor.state.selection;

    // If cursor is inside an existing link, get its URL
    const linkAttrs = editor.getAttributes('link');
    const initialUrl = linkAttrs.href || '';

    // Compute position above the selection
    const editorElement = view.dom.closest('.overflow-auto') || view.dom.parentElement;
    if (!editorElement) return;

    const editorRect = editorElement.getBoundingClientRect();
    const start = view.coordsAtPos(from);
    const end = view.coordsAtPos(to);

    const top = start.top - editorRect.top - 45;
    const left = (start.left + end.left) / 2 - editorRect.left;

    setState({
      isPopoverOpen: true,
      popoverPosition: { top, left },
      initialUrl,
    });
  }, [editor]);

  const closeLinkPopover = useCallback(() => {
    setState((prev) => ({ ...prev, isPopoverOpen: false }));
  }, []);

  return {
    isPopoverOpen: state.isPopoverOpen,
    popoverPosition: state.popoverPosition,
    initialUrl: state.initialUrl,
    openLinkPopover,
    closeLinkPopover,
  };
}
