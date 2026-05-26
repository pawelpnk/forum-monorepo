import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AdminReportDeleteDialog } from './AdminReportDeleteDialog';

describe('AdminReportDeleteDialog', () => {
  it('calls onConfirm', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();

    render(
      <AdminReportDeleteDialog
        isPending={false}
        onConfirm={onConfirm}
        onCancel={vi.fn()}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Delete content' }));

    expect(onConfirm).toHaveBeenCalledOnce();
  });

  it('calls onCancel', async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();

    render(
      <AdminReportDeleteDialog
        isPending={false}
        onConfirm={vi.fn()}
        onCancel={onCancel}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(onCancel).toHaveBeenCalledOnce();
  });

  it('disables confirm and shows deleting text while pending', () => {
    render(
      <AdminReportDeleteDialog
        isPending
        onConfirm={vi.fn()}
        onCancel={vi.fn()}
      />,
    );

    expect(screen.getByRole('button', { name: 'Deleting...' })).toBeDisabled();
  });
});
