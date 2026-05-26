import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { ApiError } from '@forum/shared';
import { LoungeReplyForm } from './LoungeReplyForm';

vi.mock('emoji-picker-react', () => ({
  default: ({
    onEmojiClick,
  }: {
    onEmojiClick: (emojiData: { emoji: string }) => void;
  }) => (
    <button type="button" onClick={() => onEmojiClick({ emoji: '❤️' })}>
      Pick heart
    </button>
  ),
}));

describe('LoungeReplyForm', () => {
  it('updates textarea and calls submit and cancel callbacks', async () => {
    const user = userEvent.setup();
    const onBodyChange = vi.fn();
    const onCancel = vi.fn();
    const onSubmit = vi.fn();

    render(
      <LoungeReplyForm
        body="Reply"
        error={null}
        isPending={false}
        loungePostId={7}
        onBodyChange={onBodyChange}
        onCancel={onCancel}
        onSubmit={onSubmit}
      />,
    );

    await user.type(
      screen.getByRole('textbox', { name: 'Reply to lounge post 7' }),
      '!',
    );
    await user.click(screen.getByRole('button', { name: 'Post reply' }));
    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(onBodyChange).toHaveBeenCalledWith('Reply!');
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('disables submit when body is empty', () => {
    render(
      <LoungeReplyForm
        body=" "
        error={null}
        isPending={false}
        loungePostId={7}
        onBodyChange={vi.fn()}
        onCancel={vi.fn()}
        onSubmit={vi.fn()}
      />,
    );

    expect(screen.getByRole('button', { name: 'Post reply' })).toBeDisabled();
  });

  it('inserts emoji at the textarea cursor', async () => {
    const user = userEvent.setup();

    render(<LoungeReplyHarness />);

    const textarea = screen.getByRole('textbox', {
      name: 'Reply to lounge post 7',
    });
    await user.type(textarea, 'Hello world');
    textarea.setSelectionRange(6, 6);

    await user.click(screen.getByRole('button', { name: 'Add emoji' }));
    await user.click(await screen.findByRole('button', { name: 'Pick heart' }));

    expect(textarea).toHaveValue('Hello ❤️world');
  });

  it('renders ErrorState', () => {
    const error: ApiError = {
      error: {
        code: 'validation_error',
        message: 'Reply cannot be blank',
        details: {},
      },
    };

    render(
      <LoungeReplyForm
        body="Reply"
        error={error}
        isPending={false}
        loungePostId={7}
        onBodyChange={vi.fn()}
        onCancel={vi.fn()}
        onSubmit={vi.fn()}
      />,
    );

    expect(screen.getByText('Reply cannot be blank')).toBeInTheDocument();
  });
});

function LoungeReplyHarness() {
  const [body, setBody] = useState('');

  return (
    <LoungeReplyForm
      body={body}
      error={null}
      isPending={false}
      loungePostId={7}
      onBodyChange={setBody}
      onCancel={vi.fn()}
      onSubmit={vi.fn()}
    />
  );
}
