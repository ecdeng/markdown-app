'use client';

import { useState } from 'react';
import { Button } from '../ui/Button';

interface CommentReplyFormProps {
  onSubmit: (body: string) => void;
  placeholder?: string;
  submitLabel?: string;
}

export function CommentReplyForm({
  onSubmit,
  placeholder = 'Write a reply...',
  submitLabel = 'Reply',
}: CommentReplyFormProps) {
  const [body, setBody] = useState('');

  const handleSubmit = () => {
    if (!body.trim()) return;
    onSubmit(body.trim());
    setBody('');
  };

  return (
    <div className="flex flex-col gap-2">
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder={placeholder}
        className="w-full border border-border rounded-md px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-accent"
        rows={2}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
            handleSubmit();
          }
        }}
      />
      <div className="flex justify-end">
        <Button size="sm" onClick={handleSubmit} disabled={!body.trim()}>
          {submitLabel}
        </Button>
      </div>
    </div>
  );
}
