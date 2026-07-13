import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AdminUsersPage } from './AdminUsersPage';
import { useAdminUsers } from '../../hooks/queries/admin/useAdminUsers';
import { useAuth } from '../../ui/auth/useAuth';
import { adminUser } from '../../hooks/queries/admin/adminHookTestFixtures';

vi.mock('@tanstack/react-router', () => ({
  Link: ({
    children,
    to,
    params,
    className,
  }: {
    children: React.ReactNode;
    to: string;
    params?: { userId?: string };
    className?: string;
  }) => (
    <a
      href={params?.userId ? `/admin/users/${params.userId}` : to}
      className={className}
    >
      {children}
    </a>
  ),
}));

vi.mock('../../hooks/queries/admin/useAdminUsers', () => ({
  useAdminUsers: vi.fn(),
}));

vi.mock('../../ui/auth/useAuth', () => ({
  useAuth: vi.fn(),
}));

vi.mock('../../ui/auth/AuthenticatedOnly', () => ({
  AuthenticatedOnly: ({ children }: { children: React.ReactNode }) => children,
}));

type UseAuthReturn = ReturnType<typeof useAuth>;
type UseAdminUsersReturn = ReturnType<typeof useAdminUsers>;

function createUseAuthMock(
  overrides: Partial<UseAuthReturn> = {},
): UseAuthReturn {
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
    ...overrides,
  };
}

describe('AdminUsersPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useAuth).mockReturnValue(createUseAuthMock());
    vi.mocked(useAdminUsers).mockReturnValue({
      data: { users: [adminUser] },
      error: null,
      isLoading: false,
    } as UseAdminUsersReturn);
  });

  it('renders admin user list and active restrictions', () => {
    render(<AdminUsersPage />);

    expect(
      screen.getByRole('heading', { name: 'Admin users' }),
    ).toBeInTheDocument();
    expect(screen.getByText(adminUser.email)).toBeInTheDocument();
    expect(screen.getByText('1 active')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Manage' })).toHaveAttribute(
      'href',
      `/admin/users/${adminUser.id}`,
    );
  });

  it('hides user list from non-admins', () => {
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        user: {
          id: 2,
          email: 'member@example.com',
          username: 'member',
          role: 'member',
        },
      }),
    );

    render(<AdminUsersPage />);

    expect(screen.getByText('Admin access required')).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: 'Admin users' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(
        'Review accounts, apply restrictions, and revoke active bans.',
      ),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: 'Manage' }),
    ).not.toBeInTheDocument();
    expect(useAdminUsers).toHaveBeenCalledWith(false);
  });
});
