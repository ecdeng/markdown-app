import { Editor } from '@tiptap/react';

export function serializeEditorToMarkdown(editor: Editor): string {
  const html = editor.getHTML();
  return htmlToMarkdown(html);
}

function htmlToMarkdown(html: string): string {
  let md = html;

  // Handle comment marks
  md = md.replace(
    /<mark[^>]*data-comment="([^"]*)"[^>]*>([\s\S]*?)<\/mark>/g,
    (_, threadId, text) => `<!-- comment-start:${threadId} -->${text}<!-- comment-end:${threadId} -->`
  );

  // Handle suggestion deletion marks
  md = md.replace(
    /<span[^>]*data-suggestion-delete="([^"]*)"[^>]*>([\s\S]*?)<\/span>/g,
    (_, suggestionId, text) => `<!-- suggestion-delete-start:${suggestionId} -->${text}<!-- suggestion-delete-end:${suggestionId} -->`
  );

  // Handle suggestion insertion marks
  md = md.replace(
    /<span[^>]*data-suggestion-insert="([^"]*)"[^>]*>([\s\S]*?)<\/span>/g,
    (_, suggestionId, text) => `<!-- suggestion-insert-start:${suggestionId} -->${text}<!-- suggestion-insert-end:${suggestionId} -->`
  );

  // Headings
  md = md.replace(/<h1[^>]*>([\s\S]*?)<\/h1>/g, '# $1\n\n');
  md = md.replace(/<h2[^>]*>([\s\S]*?)<\/h2>/g, '## $1\n\n');
  md = md.replace(/<h3[^>]*>([\s\S]*?)<\/h3>/g, '### $1\n\n');

  // Bold, italic, underline, strikethrough
  md = md.replace(/<strong[^>]*>([\s\S]*?)<\/strong>/g, '**$1**');
  md = md.replace(/<em[^>]*>([\s\S]*?)<\/em>/g, '*$1*');
  md = md.replace(/<s[^>]*>([\s\S]*?)<\/s>/g, '~~$1~~');
  md = md.replace(/<u[^>]*>([\s\S]*?)<\/u>/g, '$1');

  // Code blocks (before inline code)
  md = md.replace(/<pre[^>]*><code[^>]*>([\s\S]*?)<\/code><\/pre>/g, '```\n$1\n```\n\n');
  // Inline code
  md = md.replace(/<code[^>]*>([\s\S]*?)<\/code>/g, '`$1`');

  // Blockquote
  md = md.replace(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/g, (_, content) => {
    const lines = content.replace(/<\/?p[^>]*>/g, '').trim().split('\n');
    return lines.map((l: string) => `> ${l}`).join('\n') + '\n\n';
  });

  // Lists
  md = md.replace(/<ul[^>]*>([\s\S]*?)<\/ul>/g, (_, content) => {
    return content.replace(/<li[^>]*>([\s\S]*?)<\/li>/g, '- $1\n') + '\n';
  });
  md = md.replace(/<ol[^>]*>([\s\S]*?)<\/ol>/g, (_, content) => {
    let i = 0;
    return content.replace(/<li[^>]*>([\s\S]*?)<\/li>/g, (_match: string, text: string) => {
      i++;
      return `${i}. ${text}\n`;
    }) + '\n';
  });

  // Horizontal rule
  md = md.replace(/<hr[^>]*\/?>/g, '---\n\n');

  // Paragraphs
  md = md.replace(/<p[^>]*>([\s\S]*?)<\/p>/g, '$1\n\n');

  // Line breaks
  md = md.replace(/<br\s*\/?>/g, '\n');

  // Strip remaining HTML tags
  md = md.replace(/<[^>]+>/g, '');

  // Clean up excessive newlines
  md = md.replace(/\n{3,}/g, '\n\n');

  // Decode HTML entities
  md = md.replace(/&amp;/g, '&');
  md = md.replace(/&lt;/g, '<');
  md = md.replace(/&gt;/g, '>');
  md = md.replace(/&quot;/g, '"');
  md = md.replace(/&#39;/g, "'");

  return md.trim();
}
