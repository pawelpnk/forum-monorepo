import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { LoungeEditForm } from './LoungeEditForm';

describe('LoungeEditForm', () => {
  it('updates textarea and calls save and cancel callbacks', async () => {
    const user = userEvent.setup();
    const onBodyChange = vi.fn();
    const onCancel = vi.fn();
    const onSave = vi.fn();

    render(
      <LoungeEditForm
        ariaLabel="Edit lounge post 1"
        body="Draft"
        isPending={false}
        onBodyChange={onBodyChange}
        onCancel={onCancel}
        onSave={onSave}
      />,
    );

    await user.type(
      screen.getByRole('textbox', { name: 'Edit lounge post 1' }),
      '!',
    );
    await user.click(screen.getByRole('button', { name: 'Save' }));
    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(onBodyChange).toHaveBeenCalledWith('Draft!');
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('disables save when body is empty', () => {
    render(
      <LoungeEditForm
        ariaLabel="Edit lounge reply 10"
        body="   "
        isPending={false}
        onBodyChange={vi.fn()}
        onCancel={vi.fn()}
        onSave={vi.fn()}
      />,
    );

    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
  });
});
