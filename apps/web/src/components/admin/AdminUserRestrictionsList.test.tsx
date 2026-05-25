import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiError } from '@forum/shared';
import { useRevokeUserRestriction } from '../../hooks/queries/admin/useRevokeUserRestriction';
import { adminUser } from '../../hooks/queries/admin/adminHookTestFixtures';
import { AdminUserRestrictionsList } from './AdminUserRestrictionsList';

const revokeRestrictionMutateMock = vi.fn();

vi.mock('../../hooks/queries/admin/useRevokeUserRestriction', () => ({
  useRevokeUserRestriction: vi.fn(),
}));

type UseRevokeRestrictionReturn = ReturnType<typeof useRevokeUserRestriction>;

describe('AdminUserRestrictionsList', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useRevokeUserRestriction).mockReturnValue({
      mutate: revokeRestrictionMutateMock,
      isPending: false,
      error: null,
    } as UseRevokeRestrictionReturn);
  });

  it('renders empty state', () => {
    render(
      <AdminUserRestrictionsList user={{ ...adminUser, restrictions: [] }} />,
    );

    expect(screen.getByText('No restrictions')).toBeInTheDocument();
  });

  it('renders restrictions', () => {
    render(<AdminUserRestrictionsList user={adminUser} />);

    expect(screen.getByText('Restrictions')).toBeInTheDocument();
    expect(screen.getByText('Posting ban')).toBeInTheDocument();
  });

  it('calls revoke mutation with userId and restrictionId', async () => {
    const user = userEvent.setup();

    render(<AdminUserRestrictionsList user={adminUser} />);

    await user.click(screen.getByRole('button', { name: 'Revoke' }));

    expect(revokeRestrictionMutateMock).toHaveBeenCalledWith({
      userId: adminUser.id,
      restrictionId: adminUser.restrictions?.[0]?.id,
    });
  });

  it('renders revoke ErrorState', () => {
    const error: ApiError = {
      error: {
        code: 'forbidden',
        message: 'Forbidden',
        details: {},
      },
    };

    vi.mocked(useRevokeUserRestriction).mockReturnValue({
      mutate: revokeRestrictionMutateMock,
      isPending: false,
      error,
    } as UseRevokeRestrictionReturn);

    render(<AdminUserRestrictionsList user={adminUser} />);

    expect(screen.getAllByText('Forbidden')).toHaveLength(2);
  });
});
