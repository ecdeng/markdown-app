import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import Underline from '@tiptap/extension-underline';
import Highlight from '@tiptap/extension-highlight';
import Typography from '@tiptap/extension-typography';
import Link from '@tiptap/extension-link';
import { CommentMark } from './extensions/comment-mark';
import { SuggestionDeletion, SuggestionInsertion } from './extensions/suggestion-mark';

export function getEditorExtensions() {
  return [
    StarterKit.configure({
      heading: { levels: [1, 2, 3] },
    }),
    Link.configure({
      openOnClick: false,
      autolink: true,
      linkOnPaste: true,
      HTMLAttributes: {
        target: '_blank',
        rel: 'noopener noreferrer',
      },
    }),
    Placeholder.configure({
      placeholder: 'Start writing...',
    }),
    Underline,
    Highlight,
    Typography,
    CommentMark,
    SuggestionDeletion,
    SuggestionInsertion,
  ];
}
