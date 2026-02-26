'use client';

import { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Button } from './Button';

interface NamePromptDialogProps {
  open: boolean;
  onSubmit: (name: string) => void;
}

export function NamePromptDialog({ open, onSubmit }: NamePromptDialogProps) {
  const [name, setName] = useState('');

  return (
    <Dialog.Root open={open}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/40 z-50" />
        <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-background rounded-lg p-6 w-[400px] shadow-xl z-50">
          <Dialog.Title className="text-lg font-semibold mb-2">
            Welcome! What&apos;s your name?
          </Dialog.Title>
          <Dialog.Description className="text-sm text-muted-foreground mb-4">
            Your name will appear on comments and suggestions you make.
          </Dialog.Description>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your name..."
            className="w-full border border-border rounded-md px-3 py-2 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-accent"
            onKeyDown={(e) => {
              if (e.key === 'Enter') onSubmit(name);
            }}
            autoFocus
          />
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onSubmit('Anonymous')}
            >
              Skip
            </Button>
            <Button size="sm" onClick={() => onSubmit(name)}>
              Continue
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
