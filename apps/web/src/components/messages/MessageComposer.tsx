import type { FormEvent, KeyboardEvent } from 'react';
import { Button } from '../../ui/primitives/button/Button';
import { Textarea } from '../../ui/primitives/textarea/Textarea';

type Props = {
  body: string;
  isPending: boolean;
  onBodyChange: (body: string) => void;
  onSubmit: () => void;
};

const composerClass =
  'shrink-0 border-t border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950';
const formClass = 'flex items-end gap-3';
const composerTextareaClass = 'max-h-32 min-h-11 resize-none';

export function MessageComposer({
  body,
  isPending,
  onBodyChange,
  onSubmit,
}: Props) {
  const canSubmit = !isPending && body.trim().length > 0;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submitIfAllowed();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== 'Enter' || event.shiftKey) return;

    event.preventDefault();
    submitIfAllowed();
  }

  function submitIfAllowed() {
    if (!canSubmit) return;

    onSubmit();
  }

  return (
    <div className={composerClass}>
      <form className={formClass} onSubmit={handleSubmit}>
        <Textarea
          value={body}
          onChange={(event) => onBodyChange(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Write a message"
          rows={2}
          maxLength={5000}
          disabled={isPending}
          className={composerTextareaClass}
        />
        <Button type="submit" disabled={!canSubmit}>
          {isPending ? 'Sending...' : 'Send'}
        </Button>
      </form>
    </div>
  );
}
