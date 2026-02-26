import { Mark, mergeAttributes } from '@tiptap/react';

declare module '@tiptap/react' {
  interface Commands<ReturnType> {
    suggestionDeletion: {
      setSuggestionDeletion: (suggestionId: string) => ReturnType;
      unsetSuggestionDeletion: (suggestionId: string) => ReturnType;
    };
    suggestionInsertion: {
      setSuggestionInsertion: (suggestionId: string) => ReturnType;
      unsetSuggestionInsertion: (suggestionId: string) => ReturnType;
    };
  }
}

export const SuggestionDeletion = Mark.create({
  name: 'suggestionDeletion',

  addOptions() {
    return {
      HTMLAttributes: {},
    };
  },

  addAttributes() {
    return {
      suggestionId: {
        default: null,
        parseHTML: (element: HTMLElement) => element.getAttribute('data-suggestion-delete'),
        renderHTML: (attributes: Record<string, string>) => {
          if (!attributes.suggestionId) return {};
          return { 'data-suggestion-delete': attributes.suggestionId };
        },
      },
    };
  },

  parseHTML() {
    return [{ tag: 'span[data-suggestion-delete]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['span', mergeAttributes(this.options.HTMLAttributes, HTMLAttributes), 0];
  },

  addCommands() {
    return {
      setSuggestionDeletion:
        (suggestionId: string) =>
        ({ commands }) => {
          return commands.setMark(this.name, { suggestionId });
        },
      unsetSuggestionDeletion:
        (suggestionId: string) =>
        ({ tr, state }) => {
          const { doc } = state;
          doc.descendants((node, pos) => {
            if (node.isText) {
              node.marks.forEach((mark) => {
                if (
                  mark.type.name === this.name &&
                  mark.attrs.suggestionId === suggestionId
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

export const SuggestionInsertion = Mark.create({
  name: 'suggestionInsertion',

  addOptions() {
    return {
      HTMLAttributes: {},
    };
  },

  addAttributes() {
    return {
      suggestionId: {
        default: null,
        parseHTML: (element: HTMLElement) => element.getAttribute('data-suggestion-insert'),
        renderHTML: (attributes: Record<string, string>) => {
          if (!attributes.suggestionId) return {};
          return { 'data-suggestion-insert': attributes.suggestionId };
        },
      },
    };
  },

  parseHTML() {
    return [{ tag: 'span[data-suggestion-insert]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ['span', mergeAttributes(this.options.HTMLAttributes, HTMLAttributes), 0];
  },

  addCommands() {
    return {
      setSuggestionInsertion:
        (suggestionId: string) =>
        ({ commands }) => {
          return commands.setMark(this.name, { suggestionId });
        },
      unsetSuggestionInsertion:
        (suggestionId: string) =>
        ({ tr, state }) => {
          const { doc } = state;
          doc.descendants((node, pos) => {
            if (node.isText) {
              node.marks.forEach((mark) => {
                if (
                  mark.type.name === this.name &&
                  mark.attrs.suggestionId === suggestionId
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
