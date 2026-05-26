import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { MessageComposer } from './MessageComposer';

vi.mock('emoji-picker-react', () => ({
  default: ({
    onEmojiClick,
  }: {
    onEmojiClick: (emojiData: { emoji: string }) => void;
  }) => (
    <button type="button" onClick={() => onEmojiClick({ emoji: '🔥' })}>
      Pick fire
    </button>
  ),
}));

describe('MessageComposer', () => {
  it('sends with the submit button', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    renderComposer({ onSubmit });

    await user.type(screen.getByPlaceholderText('Write a message'), 'Hello');
    await user.click(screen.getByRole('button', { name: 'Send' }));

    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it('sends with Enter', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    renderComposer({ onSubmit });

    await user.type(screen.getByPlaceholderText('Write a message'), 'Hello');
    await user.keyboard('{Enter}');

    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it('does not submit with Shift+Enter', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    renderComposer({ onSubmit });

    const textarea = screen.getByPlaceholderText('Write a message');
    await user.type(textarea, 'Line one');
    await user.keyboard('{Shift>}{Enter}{/Shift}');
    await user.type(textarea, 'Line two');

    expect(textarea).toHaveValue('Line one\nLine two');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('does not submit an empty message', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    renderComposer({ onSubmit });

    expect(screen.getByRole('button', { name: 'Send' })).toBeDisabled();
    await user.type(screen.getByPlaceholderText('Write a message'), '   ');
    await user.keyboard('{Enter}');

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('inserts emoji without submitting', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    renderComposer({ onSubmit });

    const textarea = screen.getByPlaceholderText('Write a message');
    await user.type(textarea, 'Hello world');
    textarea.setSelectionRange(6, 6);

    await user.click(screen.getByRole('button', { name: 'Add emoji' }));
    await user.click(await screen.findByRole('button', { name: 'Pick fire' }));

    expect(textarea).toHaveValue('Hello 🔥world');
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

function renderComposer({ onSubmit }: { onSubmit: () => void }) {
  function Harness() {
    const [body, setBody] = useState('');

    return (
      <MessageComposer
        body={body}
        isPending={false}
        onBodyChange={setBody}
        onSubmit={onSubmit}
      />
    );
  }

  return render(<Harness />);
}
