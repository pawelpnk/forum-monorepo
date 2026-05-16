import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { ApiError } from '@forum/shared';
import { LoungeReplyForm } from './LoungeReplyForm';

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
