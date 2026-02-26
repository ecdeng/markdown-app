'use client';

import { Editor } from '@tiptap/react';
import * as Tooltip from '@radix-ui/react-tooltip';
import { Button } from '../ui/Button';
import { clsx } from 'clsx';

export type EditorMode = 'edit' | 'suggest' | 'view';

interface EditorToolbarProps {
  editor: Editor | null;
  mode: EditorMode;
  onModeChange: (mode: EditorMode) => void;
  saveStatus: string;
  documentTitle: string;
  onTitleChange: (title: string) => void;
  onSaveVersion: () => void;
}

interface ToolbarItem {
  label: string;
  description: string;
  shortcut?: string;
  action: () => void;
  isActive: boolean;
}

function ToolbarButton({ label, description, shortcut, action, isActive }: ToolbarItem) {
  return (
    <Tooltip.Root delayDuration={300}>
      <Tooltip.Trigger asChild>
        <Button
          variant="ghost"
          size="icon"
          onClick={action}
          className={clsx('text-sm', isActive && 'bg-muted font-bold')}
        >
          {label}
        </Button>
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          side="bottom"
          sideOffset={6}
          className="z-50 bg-foreground text-background rounded-md px-3 py-1.5 text-xs shadow-md animate-in fade-in-0 zoom-in-95"
        >
          <div className="font-medium">{description}</div>
          {shortcut && (
            <div className="text-background/60 mt-0.5">
              {shortcut}
            </div>
          )}
          <Tooltip.Arrow className="fill-foreground" />
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

export function EditorToolbar({
  editor,
  mode,
  onModeChange,
  saveStatus,
  documentTitle,
  onTitleChange,
  onSaveVersion,
}: EditorToolbarProps) {
  if (!editor) return null;

  const isMac = typeof navigator !== 'undefined' && navigator.platform.includes('Mac');
  const mod = isMac ? '\u2318' : 'Ctrl';

  return (
    <Tooltip.Provider>
      <div className="border-b border-border bg-background sticky top-0 z-10">
        {/* Title bar */}
        <div className="flex items-center gap-3 px-4 py-2 border-b border-border">
          <a href="/documents" className="text-muted-foreground hover:text-foreground text-sm">
            &larr; Back
          </a>
          <input
            type="text"
            value={documentTitle}
            onChange={(e) => onTitleChange(e.target.value)}
            className="flex-1 text-lg font-semibold bg-transparent border-none outline-none"
            placeholder="Document title..."
          />
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            {saveStatus === 'saving' && <span>Saving...</span>}
            {saveStatus === 'saved' && <span>Saved</span>}
            {saveStatus === 'error' && <span className="text-destructive">Save failed</span>}
          </div>
          <Button variant="outline" size="sm" onClick={onSaveVersion}>
            Save version
          </Button>
        </div>

        {/* Formatting toolbar */}
        <div className="flex items-center gap-1 px-4 py-1 flex-wrap">
          {/* Text formatting */}
          <ToolbarButton
            label="B"
            description="Bold"
            shortcut={`${mod}+B`}
            action={() => editor.chain().focus().toggleBold().run()}
            isActive={editor.isActive('bold')}
          />
          <ToolbarButton
            label="I"
            description="Italic"
            shortcut={`${mod}+I`}
            action={() => editor.chain().focus().toggleItalic().run()}
            isActive={editor.isActive('italic')}
          />
          <ToolbarButton
            label="U"
            description="Underline"
            shortcut={`${mod}+U`}
            action={() => editor.chain().focus().toggleUnderline().run()}
            isActive={editor.isActive('underline')}
          />
          <ToolbarButton
            label="S"
            description="Strikethrough"
            shortcut={`${mod}+Shift+S`}
            action={() => editor.chain().focus().toggleStrike().run()}
            isActive={editor.isActive('strike')}
          />
          <ToolbarButton
            label="`"
            description="Inline Code"
            shortcut={`${mod}+E`}
            action={() => editor.chain().focus().toggleCode().run()}
            isActive={editor.isActive('code')}
          />

          <div className="w-px h-5 bg-border mx-1" />

          {/* Headings */}
          <ToolbarButton
            label="H1"
            description="Heading 1"
            shortcut={`${mod}+Alt+1`}
            action={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
            isActive={editor.isActive('heading', { level: 1 })}
          />
          <ToolbarButton
            label="H2"
            description="Heading 2"
            shortcut={`${mod}+Alt+2`}
            action={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
            isActive={editor.isActive('heading', { level: 2 })}
          />
          <ToolbarButton
            label="H3"
            description="Heading 3"
            shortcut={`${mod}+Alt+3`}
            action={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
            isActive={editor.isActive('heading', { level: 3 })}
          />

          <div className="w-px h-5 bg-border mx-1" />

          {/* Lists & blocks */}
          <ToolbarButton
            label="UL"
            description="Bullet List"
            shortcut={`${mod}+Shift+8`}
            action={() => editor.chain().focus().toggleBulletList().run()}
            isActive={editor.isActive('bulletList')}
          />
          <ToolbarButton
            label="OL"
            description="Numbered List"
            shortcut={`${mod}+Shift+7`}
            action={() => editor.chain().focus().toggleOrderedList().run()}
            isActive={editor.isActive('orderedList')}
          />
          <ToolbarButton
            label="BQ"
            description="Blockquote"
            shortcut={`${mod}+Shift+B`}
            action={() => editor.chain().focus().toggleBlockquote().run()}
            isActive={editor.isActive('blockquote')}
          />
          <ToolbarButton
            label="CB"
            description="Code Block"
            shortcut={`${mod}+Alt+C`}
            action={() => editor.chain().focus().toggleCodeBlock().run()}
            isActive={editor.isActive('codeBlock')}
          />

          <div className="w-px h-5 bg-border mx-1" />

          <ToolbarButton
            label="HR"
            description="Horizontal Rule"
            action={() => editor.chain().focus().setHorizontalRule().run()}
            isActive={false}
          />

          {/* Spacer */}
          <div className="flex-1" />

          {/* Mode toggle */}
          <div className="flex items-center gap-0.5 bg-muted rounded-md p-0.5">
            {(['edit', 'suggest', 'view'] as const).map((m) => (
              <button
                key={m}
                onClick={() => onModeChange(m)}
                className={clsx(
                  'px-3 py-1 text-xs rounded font-medium transition-colors capitalize',
                  mode === m
                    ? 'bg-background shadow-sm text-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {m === 'suggest' ? 'Suggesting' : m === 'edit' ? 'Editing' : 'Viewing'}
              </button>
            ))}
          </div>
        </div>
      </div>
    </Tooltip.Provider>
  );
}
