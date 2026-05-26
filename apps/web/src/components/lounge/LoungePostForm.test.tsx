import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { ApiError } from '@forum/shared';
import { LoungePostForm } from './LoungePostForm';

vi.mock('emoji-picker-react', () => ({
  default: ({
    onEmojiClick,
  }: {
    onEmojiClick: (emojiData: { emoji: string }) => void;
  }) => (
    <button type="button" onClick={() => onEmojiClick({ emoji: '😂' })}>
      Pick laugh
    </button>
  ),
}));

describe('LoungePostForm', () => {
  it('renders sign-in state for guests', () => {
    render(
      <LoungePostForm
        body=""
        error={null}
        isAuthenticated={false}
        isPending={false}
        onBodyChange={vi.fn()}
        onSubmit={vi.fn()}
      />,
    );

    expect(
      screen.getByText('Sign in to create a lounge post.'),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('textbox', { name: 'Create lounge post' }),
    ).not.toBeInTheDocument();
  });

  it('updates textarea and calls submit for authenticated users', async () => {
    const user = userEvent.setup();
    const onBodyChange = vi.fn();
    const onSubmit = vi.fn();

    render(
      <LoungePostForm
        body="Hello"
        error={null}
        isAuthenticated
        isPending={false}
        onBodyChange={onBodyChange}
        onSubmit={onSubmit}
      />,
    );

    await user.type(
      screen.getByRole('textbox', { name: 'Create lounge post' }),
      '!',
    );
    await user.click(screen.getByRole('button', { name: 'Post' }));

    expect(onBodyChange).toHaveBeenCalledWith('Hello!');
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('inserts emoji at the textarea cursor', async () => {
    const user = userEvent.setup();

    render(<LoungePostHarness />);

    const textarea = screen.getByRole('textbox', {
      name: 'Create lounge post',
    });
    await user.type(textarea, 'Hello world');
    textarea.setSelectionRange(6, 6);

    await user.click(screen.getByRole('button', { name: 'Add emoji' }));
    await user.click(await screen.findByRole('button', { name: 'Pick laugh' }));

    expect(textarea).toHaveValue('Hello 😂world');
  });

  it('disables submit when body is empty and renders errors', () => {
    const error: ApiError = {
      error: {
        code: 'validation_error',
        message: 'Body cannot be blank',
        details: {},
      },
    };

    render(
      <LoungePostForm
        body=" "
        error={error}
        isAuthenticated
        isPending={false}
        onBodyChange={vi.fn()}
        onSubmit={vi.fn()}
      />,
    );

    expect(screen.getByRole('button', { name: 'Post' })).toBeDisabled();
    expect(screen.getByText('Body cannot be blank')).toBeInTheDocument();
  });
});

function LoungePostHarness() {
  const [body, setBody] = useState('');

  return (
    <LoungePostForm
      body={body}
      error={null}
      isAuthenticated
      isPending={false}
      onBodyChange={setBody}
      onSubmit={vi.fn()}
    />
  );
}
