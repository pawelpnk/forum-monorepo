import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { userRestriction } from '../../hooks/queries/admin/adminHookTestFixtures';
import { AdminUserRestrictionItem } from './AdminUserRestrictionItem';

describe('AdminUserRestrictionItem', () => {
  it('renders Login ban title', () => {
    render(
      <AdminUserRestrictionItem
        restriction={{ ...userRestriction, kind: 'login_ban' }}
        userId={7}
        isPending={false}
        onRevoke={vi.fn()}
      />,
    );

    expect(screen.getByText('Login ban')).toBeInTheDocument();
  });

  it('renders Posting ban title', () => {
    render(
      <AdminUserRestrictionItem
        restriction={userRestriction}
        userId={7}
        isPending={false}
        onRevoke={vi.fn()}
      />,
    );

    expect(screen.getByText('Posting ban')).toBeInTheDocument();
  });

  it('renders reason', () => {
    render(
      <AdminUserRestrictionItem
        restriction={userRestriction}
        userId={7}
        isPending={false}
        onRevoke={vi.fn()}
      />,
    );

    expect(screen.getByText('Spam')).toBeInTheDocument();
  });

  it('renders fallback reason', () => {
    render(
      <AdminUserRestrictionItem
        restriction={{ ...userRestriction, reason: null }}
        userId={7}
        isPending={false}
        onRevoke={vi.fn()}
      />,
    );

    expect(screen.getByText('No reason provided')).toBeInTheDocument();
  });

  it('shows Revoked when revoked_at exists', () => {
    render(
      <AdminUserRestrictionItem
        restriction={{
          ...userRestriction,
          revoked_at: '2026-05-24T10:00:00.000Z',
        }}
        userId={7}
        isPending={false}
        onRevoke={vi.fn()}
      />,
    );

    expect(screen.getByText('Revoked')).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Revoke' }),
    ).not.toBeInTheDocument();
  });

  it('calls onRevoke for active restriction', async () => {
    const user = userEvent.setup();
    const onRevoke = vi.fn();

    render(
      <AdminUserRestrictionItem
        restriction={userRestriction}
        userId={7}
        isPending={false}
        onRevoke={onRevoke}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Revoke' }));

    expect(onRevoke).toHaveBeenCalledWith(userRestriction.id);
  });
});
