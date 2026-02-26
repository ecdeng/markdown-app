import {
  CommentMarker,
  SuggestionMarker,
  COMMENT_START_RE,
  COMMENT_END_RE,
  SUGGESTION_START_RE,
  SUGGESTION_END_RE,
  ALL_MARKERS_RE,
} from './marker-types';

interface ParseResult {
  cleanContent: string;
  commentMarkers: CommentMarker[];
  suggestionMarkers: SuggestionMarker[];
}

export function parseMarkdownWithMarkers(markdown: string): ParseResult {
  const commentMarkers: CommentMarker[] = [];
  const suggestionMarkers: SuggestionMarker[] = [];

  // Find all comment markers (start/end pairs)
  const commentStarts = new Map<string, number>();
  let match: RegExpExecArray | null;

  // We need to track positions in the cleaned text
  // Strategy: find markers, record their positions, then compute cleaned-text positions
  const allMarkerPositions: { start: number; end: number; type: string; id: string }[] = [];

  const startRe = new RegExp(COMMENT_START_RE.source, 'g');
  while ((match = startRe.exec(markdown)) !== null) {
    allMarkerPositions.push({
      start: match.index,
      end: match.index + match[0].length,
      type: 'comment-start',
      id: match[1],
    });
  }

  const endRe = new RegExp(COMMENT_END_RE.source, 'g');
  while ((match = endRe.exec(markdown)) !== null) {
    allMarkerPositions.push({
      start: match.index,
      end: match.index + match[0].length,
      type: 'comment-end',
      id: match[1],
    });
  }

  const sugStartRe = new RegExp(SUGGESTION_START_RE.source, 'g');
  while ((match = sugStartRe.exec(markdown)) !== null) {
    allMarkerPositions.push({
      start: match.index,
      end: match.index + match[0].length,
      type: 'suggestion-start',
      id: match[1],
    });
  }

  const sugEndRe = new RegExp(SUGGESTION_END_RE.source, 'g');
  while ((match = sugEndRe.exec(markdown)) !== null) {
    allMarkerPositions.push({
      start: match.index,
      end: match.index + match[0].length,
      type: 'suggestion-end',
      id: match[1],
    });
  }

  // Sort by position
  allMarkerPositions.sort((a, b) => a.start - b.start);

  // Build cleaned content and mapping
  let cleanContent = '';
  let lastEnd = 0;
  const offsetMapping: { originalPos: number; cleanPos: number }[] = [];

  for (const marker of allMarkerPositions) {
    const textBefore = markdown.slice(lastEnd, marker.start);
    cleanContent += textBefore;
    offsetMapping.push({ originalPos: marker.start, cleanPos: cleanContent.length });
    offsetMapping.push({ originalPos: marker.end, cleanPos: cleanContent.length });
    lastEnd = marker.end;
  }
  cleanContent += markdown.slice(lastEnd);

  // Helper to convert original position to clean position
  function toCleanPos(originalPos: number): number {
    let offset = 0;
    for (const marker of allMarkerPositions) {
      if (marker.start <= originalPos) {
        const markerLen = marker.end - marker.start;
        if (marker.end <= originalPos) {
          offset += markerLen;
        } else {
          offset += originalPos - marker.start;
        }
      }
    }
    return originalPos - offset;
  }

  // Process comment pairs
  const commentStartMap = new Map<string, number>();
  for (const marker of allMarkerPositions) {
    if (marker.type === 'comment-start') {
      commentStartMap.set(marker.id, marker.end);
    } else if (marker.type === 'comment-end') {
      const startPos = commentStartMap.get(marker.id);
      if (startPos !== undefined) {
        commentMarkers.push({
          type: 'comment',
          id: marker.id,
          startOffset: toCleanPos(startPos),
          endOffset: toCleanPos(marker.start),
        });
      }
    }
  }

  // Process suggestion pairs
  const suggestionStartMap = new Map<string, number>();
  for (const marker of allMarkerPositions) {
    if (marker.type === 'suggestion-start') {
      suggestionStartMap.set(marker.id, marker.end);
    } else if (marker.type === 'suggestion-end') {
      const startPos = suggestionStartMap.get(marker.id);
      if (startPos !== undefined) {
        const markedText = cleanContent.slice(toCleanPos(startPos), toCleanPos(marker.start));
        // Suggestion text format: ~~old~~**new**
        const suggestionMatch = markedText.match(/^~~([\s\S]*)~~\*\*([\s\S]*)\*\*$/);
        if (suggestionMatch) {
          suggestionMarkers.push({
            type: 'suggestion',
            id: marker.id,
            startOffset: toCleanPos(startPos),
            endOffset: toCleanPos(marker.start),
            originalText: suggestionMatch[1],
            suggestedText: suggestionMatch[2],
          });
        }
      }
    }
  }

  return { cleanContent, commentMarkers, suggestionMarkers };
}

export function stripMarkers(markdown: string): string {
  return markdown.replace(ALL_MARKERS_RE, '');
}
