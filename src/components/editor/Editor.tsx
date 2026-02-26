'use client';

import { useEditor, EditorContent } from '@tiptap/react';
import { useEffect, useCallback, useRef } from 'react';
import { getEditorExtensions } from '@/lib/editor/editor-config';
import { EditorBubbleMenu } from './EditorBubbleMenu';
import { LinkPopover } from './LinkPopover';
import { LinkPreview } from './LinkPreview';
import { useLinkActions } from '@/hooks/useLinkActions';
import { EditorMode } from './EditorToolbar';

interface EditorProps {
  content: string;
  mode: EditorMode;
  onUpdate: (html: string) => void;
  onAddComment: (selectedText: string) => void;
  onEditorReady: (editor: ReturnType<typeof useEditor>) => void;
}

export function EditorComponent({
  content,
  mode,
  onUpdate,
  onAddComment,
  onEditorReady,
}: EditorProps) {
  const initialContentRef = useRef(content);
  const isReadyRef = useRef(false);
  const linkActionsRef = useRef<{ openLinkPopover: () => void } | null>(null);
  const modeRef = useRef(mode);
  modeRef.current = mode;

  const editor = useEditor({
    extensions: getEditorExtensions(),
    content: initialContentRef.current,
    editable: mode !== 'view',
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      onUpdate(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: 'tiptap prose prose-sm max-w-none focus:outline-none',
      },
      handleKeyDown: (_view, event) => {
        // Cmd+K / Ctrl+K to open link popover
        if ((event.metaKey || event.ctrlKey) && event.key === 'k') {
          if (modeRef.current !== 'edit') return false;
          event.preventDefault();
          linkActionsRef.current?.openLinkPopover();
          return true;
        }
        return false;
      },
    },
  });

  const {
    isPopoverOpen,
    popoverPosition,
    initialUrl,
    openLinkPopover,
    closeLinkPopover,
  } = useLinkActions(editor);

  // Keep ref in sync for the keydown handler
  linkActionsRef.current = { openLinkPopover };

  useEffect(() => {
    if (editor && !isReadyRef.current) {
      isReadyRef.current = true;
      onEditorReady(editor);
    }
  }, [editor, onEditorReady]);

  useEffect(() => {
    if (editor) {
      editor.setEditable(mode !== 'view');
    }
  }, [editor, mode]);

  const handleAddComment = useCallback(() => {
    if (!editor) return;
    const { from, to } = editor.state.selection;
    if (from === to) return;
    const selectedText = editor.state.doc.textBetween(from, to, ' ');
    onAddComment(selectedText);
  }, [editor, onAddComment]);

  const handleOpenLinkPopover = useCallback(() => {
    openLinkPopover();
  }, [openLinkPopover]);

  if (!editor) return null;

  return (
    <div className="flex-1 overflow-auto relative">
      <EditorBubbleMenu
        editor={editor}
        mode={mode}
        onAddComment={handleAddComment}
        onOpenLinkPopover={handleOpenLinkPopover}
        linkPopoverOpen={isPopoverOpen}
      />
      {isPopoverOpen && (
        <LinkPopover
          editor={editor}
          position={popoverPosition}
          initialUrl={initialUrl}
          onClose={closeLinkPopover}
        />
      )}
      <LinkPreview
        editor={editor}
        mode={mode}
        onEditLink={handleOpenLinkPopover}
      />
      <EditorContent editor={editor} />
    </div>
  );
}
