'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { Editor } from '@tiptap/react';
import * as Tabs from '@radix-ui/react-tabs';
import { EditorComponent } from './Editor';
import { EditorToolbar, EditorMode } from './EditorToolbar';
import { CommentSidebar } from '../comments/CommentSidebar';
import { SuggestionSidebar } from '../suggestions/SuggestionSidebar';
import { VersionList } from '../versions/VersionList';
import { CommentReplyForm } from '../comments/CommentReplyForm';
import { NamePromptDialog } from '../ui/NamePromptDialog';
import { useDocument } from '@/hooks/useDocument';
import { useAutoSave } from '@/hooks/useAutoSave';
import { useComments } from '@/hooks/useComments';
import { useSuggestions } from '@/hooks/useSuggestions';
import { useVersionHistory } from '@/hooks/useVersionHistory';
import { useAuthorName } from '@/hooks/useAuthorName';
import { stripMarkers } from '@/lib/editor/markdown/marker-parser';

interface EditorShellProps {
  documentId: string;
}

export function EditorShell({ documentId }: EditorShellProps) {
  const { document, loading, error, updateDocument, refetch } = useDocument(documentId);
  const { authorName, isPromptOpen, saveAuthorName } = useAuthorName();
  const [mode, setMode] = useState<EditorMode>('edit');
  const [title, setTitle] = useState('');
  const [editorInstance, setEditorInstance] = useState<Editor | null>(null);
  const [addingComment, setAddingComment] = useState(false);
  const [commentSelectedText, setCommentSelectedText] = useState('');
  const [currentContent, setCurrentContent] = useState('');
  const commentSelectionRef = useRef<{ from: number; to: number } | null>(null);
  const titleTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const {
    threads,
    activeThreadId,
    setActiveThreadId,
    createThread,
    addReply,
    resolveThread,
    deleteThread,
  } = useComments(documentId);

  const {
    suggestions,
    updateSuggestionStatus,
  } = useSuggestions(documentId);

  const {
    versions,
    createVersion,
    restoreVersion,
    maybeAutoSnapshot,
    setInitialContent: setVersionInitialContent,
  } = useVersionHistory(documentId);

  const saveFn = useCallback(
    async (content: string) => {
      await updateDocument({ content });
    },
    [updateDocument]
  );

  const {
    status: saveStatus,
    debouncedSave,
    flushSave,
    setInitialContent: setSaveInitialContent,
  } = useAutoSave(saveFn);

  // Initialize content when document loads
  useEffect(() => {
    if (document) {
      const cleanContent = stripMarkers(document.content);
      setTitle(document.title);
      setCurrentContent(document.content);
      setSaveInitialContent(document.content);
      setVersionInitialContent(document.content);
    }
  }, [document, setSaveInitialContent, setVersionInitialContent]);

  // Handle editor content updates
  const handleEditorUpdate = useCallback(
    (html: string) => {
      // For now, store the HTML as content
      // In a production app, we'd convert this back to markdown with markers
      setCurrentContent(html);
      debouncedSave(html);
      maybeAutoSnapshot(html);
    },
    [debouncedSave, maybeAutoSnapshot]
  );

  // Handle title changes with debounce
  const handleTitleChange = useCallback(
    (newTitle: string) => {
      setTitle(newTitle);
      if (titleTimeoutRef.current) clearTimeout(titleTimeoutRef.current);
      titleTimeoutRef.current = setTimeout(() => {
        updateDocument({ title: newTitle });
      }, 1000);
    },
    [updateDocument]
  );

  // Flush save on page unload
  useEffect(() => {
    const handleBeforeUnload = () => {
      flushSave(currentContent);
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [flushSave, currentContent]);

  // Comment creation flow — save selection range so we can apply the mark later
  const handleAddComment = useCallback((selectedText: string) => {
    if (editorInstance) {
      const { from, to } = editorInstance.state.selection;
      commentSelectionRef.current = { from, to };
    }
    setCommentSelectedText(selectedText);
    setAddingComment(true);
  }, [editorInstance]);

  const handleSubmitComment = useCallback(
    async (body: string) => {
      const thread = await createThread(commentSelectedText, authorName, body);
      if (thread && editorInstance && commentSelectionRef.current) {
        const { from, to } = commentSelectionRef.current;
        // Restore the original selection, then apply the comment mark
        editorInstance
          .chain()
          .focus()
          .setTextSelection({ from, to })
          .setComment(thread.id)
          .run();
      }
      commentSelectionRef.current = null;
      setAddingComment(false);
      setCommentSelectedText('');
    },
    [createThread, commentSelectedText, authorName, editorInstance]
  );

  // Comment reply
  const handleReply = useCallback(
    (threadId: string, body: string) => {
      addReply(threadId, authorName, body);
    },
    [addReply, authorName]
  );

  // Suggestion actions
  const handleAcceptSuggestion = useCallback(
    async (suggestionId: string) => {
      await updateSuggestionStatus(suggestionId, 'accepted');
      // In a full implementation, we'd apply the suggestion to the editor content
      createVersion(true);
    },
    [updateSuggestionStatus, createVersion]
  );

  const handleRejectSuggestion = useCallback(
    async (suggestionId: string) => {
      await updateSuggestionStatus(suggestionId, 'rejected');
    },
    [updateSuggestionStatus]
  );

  // Version restore
  const handleRestoreVersion = useCallback(
    async (versionNumber: number) => {
      const restored = await restoreVersion(versionNumber);
      if (restored) {
        refetch();
      }
    },
    [restoreVersion, refetch]
  );

  // Save version explicitly
  const handleSaveVersion = useCallback(() => {
    flushSave(currentContent);
    createVersion(true);
  }, [flushSave, currentContent, createVersion]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-muted-foreground">Loading document...</div>
      </div>
    );
  }

  if (error || !document) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <p className="text-destructive mb-2">{error || 'Document not found'}</p>
          <a href="/documents" className="text-accent hover:underline text-sm">
            Back to documents
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col">
      <NamePromptDialog open={isPromptOpen} onSubmit={saveAuthorName} />

      <EditorToolbar
        editor={editorInstance}
        mode={mode}
        onModeChange={setMode}
        saveStatus={saveStatus}
        documentTitle={title}
        onTitleChange={handleTitleChange}
        onSaveVersion={handleSaveVersion}
      />

      <div className="flex flex-1 overflow-hidden">
        {/* Editor */}
        <div className="flex-1 overflow-auto">
          <div className="max-w-3xl mx-auto py-8 px-4">
            <EditorComponent
              content={stripMarkers(document.content)}
              mode={mode}
              onUpdate={handleEditorUpdate}
              onAddComment={handleAddComment}
              onEditorReady={(editor) => setEditorInstance(editor as Editor)}
            />
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="w-80 border-l border-border bg-background overflow-hidden flex flex-col">
          <Tabs.Root defaultValue="comments" className="flex flex-col flex-1 overflow-hidden">
            <Tabs.List className="flex border-b border-border shrink-0">
              <Tabs.Trigger
                value="comments"
                className="flex-1 px-3 py-2 text-xs font-medium text-muted-foreground data-[state=active]:text-foreground data-[state=active]:border-b-2 data-[state=active]:border-accent transition-colors"
              >
                Comments ({threads.length})
              </Tabs.Trigger>
              <Tabs.Trigger
                value="suggestions"
                className="flex-1 px-3 py-2 text-xs font-medium text-muted-foreground data-[state=active]:text-foreground data-[state=active]:border-b-2 data-[state=active]:border-accent transition-colors"
              >
                Suggestions ({suggestions.filter((s) => s.status === 'pending').length})
              </Tabs.Trigger>
              <Tabs.Trigger
                value="versions"
                className="flex-1 px-3 py-2 text-xs font-medium text-muted-foreground data-[state=active]:text-foreground data-[state=active]:border-b-2 data-[state=active]:border-accent transition-colors"
              >
                Versions ({versions.length})
              </Tabs.Trigger>
            </Tabs.List>

            <Tabs.Content value="comments" className="flex-1 overflow-auto">
              {addingComment && (
                <div className="p-3 border-b border-border bg-muted/50">
                  <div className="text-xs text-muted-foreground mb-2">
                    Commenting on: &ldquo;{commentSelectedText}&rdquo;
                  </div>
                  <CommentReplyForm
                    onSubmit={handleSubmitComment}
                    placeholder="Write a comment..."
                    submitLabel="Comment"
                  />
                  <button
                    onClick={() => setAddingComment(false)}
                    className="text-xs text-muted-foreground hover:text-foreground mt-1"
                  >
                    Cancel
                  </button>
                </div>
              )}
              <CommentSidebar
                threads={threads}
                activeThreadId={activeThreadId}
                onSelectThread={setActiveThreadId}
                onReply={handleReply}
                onResolve={(threadId, isResolved) => resolveThread(threadId, isResolved)}
                onDelete={deleteThread}
              />
            </Tabs.Content>

            <Tabs.Content value="suggestions" className="flex-1 overflow-auto">
              <SuggestionSidebar
                suggestions={suggestions}
                onAccept={handleAcceptSuggestion}
                onReject={handleRejectSuggestion}
              />
            </Tabs.Content>

            <Tabs.Content value="versions" className="flex-1 overflow-auto">
              <VersionList
                versions={versions}
                currentContent={currentContent}
                onRestore={handleRestoreVersion}
              />
            </Tabs.Content>
          </Tabs.Root>
        </div>
      </div>
    </div>
  );
}
