import { Mark, mergeAttributes } from '@tiptap/react';

declare module '@tiptap/react' {
  interface Commands<ReturnType> {
    commentMark: {
      setComment: (threadId: string) => ReturnType;
      unsetComment: (threadId: string) => ReturnType;
    };
  }
}

export const CommentMark = Mark.create({
  name: 'commentMark',

  addOptions() {
    return {
      HTMLAttributes: {},
    };
  },

  addAttributes() {
    return {
      threadId: {
        default: null,
        parseHTML: (element: HTMLElement) => element.getAttribute('data-comment'),
        renderHTML: (attributes: Record<string, string>) => {
          if (!attributes.threadId) return {};
          return { 'data-comment': attributes.threadId };
        },
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'mark[data-comment]',
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return ['mark', mergeAttributes(this.options.HTMLAttributes, HTMLAttributes), 0];
  },

  addCommands() {
    return {
      setComment:
        (threadId: string) =>
        ({ commands }) => {
          return commands.setMark(this.name, { threadId });
        },
      unsetComment:
        (threadId: string) =>
        ({ tr, state }) => {
          const { doc } = state;
          doc.descendants((node, pos) => {
            if (node.isText) {
              node.marks.forEach((mark) => {
                if (
                  mark.type.name === this.name &&
                  mark.attrs.threadId === threadId
                ) {
                  tr.removeMark(pos, pos + node.nodeSize, mark);
                }
              });
            }
          });
          return true;
        },
    };
  },
});
