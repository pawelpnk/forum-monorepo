import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AdminUserDetailPage } from './AdminUserDetailPage';
import { useAdminUser } from '../../hooks/queries/admin/useAdminUser';
import { useCreateUserRestriction } from '../../hooks/queries/admin/useCreateUserRestriction';
import { useRevokeUserRestriction } from '../../hooks/queries/admin/useRevokeUserRestriction';
import { useAuth } from '../../ui/auth/useAuth';
import { adminUser } from '../../hooks/queries/admin/adminHookTestFixtures';

const createRestrictionMutateMock = vi.fn();
const revokeRestrictionMutateMock = vi.fn();

vi.mock('@tanstack/react-router', () => ({
  Link: ({
    children,
    to,
    className,
  }: {
    children: React.ReactNode;
    to: string;
    className?: string;
  }) => (
    <a href={to} className={className}>
      {children}
    </a>
  ),
  useParams: vi.fn(() => ({ userId: '7' })),
}));

vi.mock('../../hooks/queries/admin/useAdminUser', () => ({
  useAdminUser: vi.fn(),
}));

vi.mock('../../hooks/queries/admin/useCreateUserRestriction', () => ({
  useCreateUserRestriction: vi.fn(),
}));

vi.mock('../../hooks/queries/admin/useRevokeUserRestriction', () => ({
  useRevokeUserRestriction: vi.fn(),
}));

vi.mock('../../ui/auth/useAuth', () => ({
  useAuth: vi.fn(),
}));

vi.mock('../../ui/auth/AuthenticatedOnly', () => ({
  AuthenticatedOnly: ({ children }: { children: React.ReactNode }) => children,
}));

type UseAuthReturn = ReturnType<typeof useAuth>;
type UseAdminUserReturn = ReturnType<typeof useAdminUser>;
type UseCreateRestrictionReturn = ReturnType<typeof useCreateUserRestriction>;
type UseRevokeRestrictionReturn = ReturnType<typeof useRevokeUserRestriction>;

function createUseAuthMock(): UseAuthReturn {
  return {
    user: {
      id: 1,
      email: 'admin@example.com',
      username: 'admin',
      role: 'admin',
    },
    status: 'authenticated',
    setSession: vi.fn(),
    setUser: vi.fn(),
    setStatus: vi.fn(),
    clearSession: vi.fn(),
  };
}

describe('AdminUserDetailPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useAuth).mockReturnValue(createUseAuthMock());
    vi.mocked(useAdminUser).mockReturnValue({
      data: { user: adminUser },
      error: null,
      isLoading: false,
    } as UseAdminUserReturn);
    vi.mocked(useCreateUserRestriction).mockReturnValue({
      mutate: createRestrictionMutateMock,
      isPending: false,
      error: null,
    } as UseCreateRestrictionReturn);
    vi.mocked(useRevokeUserRestriction).mockReturnValue({
      mutate: revokeRestrictionMutateMock,
      isPending: false,
      error: null,
    } as UseRevokeRestrictionReturn);
  });

  it('renders restriction form duration options and posting scopes only', () => {
    render(<AdminUserDetailPage />);

    expect(screen.getByLabelText('Duration')).toHaveTextContent('1 hour');
    expect(screen.getByLabelText('Duration')).toHaveTextContent('Permanent');
    expect(screen.getByLabelText('Forum')).toBeInTheDocument();
    expect(screen.getByLabelText('Lounge')).toBeInTheDocument();
    expect(screen.getByLabelText('Messaging')).toBeInTheDocument();
    expect(screen.queryByLabelText('Reactions')).not.toBeInTheDocument();
  });

  it('creates a posting restriction with selected scopes', async () => {
    const user = userEvent.setup();

    render(<AdminUserDetailPage />);

    await user.click(screen.getByLabelText('Messaging'));
    await user.type(screen.getByLabelText('Reason'), 'Too much spam');
    await user.click(
      screen.getByRole('button', { name: 'Create restriction' }),
    );

    expect(createRestrictionMutateMock).toHaveBeenCalledWith(
      {
        userId: adminUser.id,
        kind: 'posting_ban',
        reason: 'Too much spam',
        duration: '1_day',
        blockedAreas: ['forum', 'messaging'],
      },
      expect.objectContaining({ onSuccess: expect.any(Function) }),
    );
  });

  it('revokes a restriction', async () => {
    const user = userEvent.setup();

    render(<AdminUserDetailPage />);

    await user.click(screen.getByRole('button', { name: 'Revoke' }));

    expect(revokeRestrictionMutateMock).toHaveBeenCalledWith({
      userId: adminUser.id,
      restrictionId: adminUser.restrictions?.[0]?.id,
    });
  });
});
