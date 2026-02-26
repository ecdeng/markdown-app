export interface CommentMarker {
  type: 'comment';
  id: string;
  startOffset: number;
  endOffset: number;
}

export interface SuggestionMarker {
  type: 'suggestion';
  id: string;
  startOffset: number;
  endOffset: number;
  originalText: string;
  suggestedText: string;
}

export type Marker = CommentMarker | SuggestionMarker;

export const COMMENT_START_RE = /<!-- comment-start:([a-f0-9-]+) -->/g;
export const COMMENT_END_RE = /<!-- comment-end:([a-f0-9-]+) -->/g;
export const SUGGESTION_START_RE = /<!-- suggestion-start:([a-f0-9-]+) -->/g;
export const SUGGESTION_END_RE = /<!-- suggestion-end:([a-f0-9-]+) -->/g;

export const ALL_MARKERS_RE = /<!-- (?:comment|suggestion)-(?:start|end):[a-f0-9-]+ -->/g;
