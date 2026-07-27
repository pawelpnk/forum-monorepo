import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useParams } from '@tanstack/react-router';
import { AdminUserDetailPage } from './AdminUserDetailPage';
import { useAdminUser } from '../../hooks/queries/admin/useAdminUser';
import { useAuth } from '../../ui/auth/useAuth';
import { adminUser } from '../../hooks/queries/admin/adminHookTestFixtures';
import type { ApiError } from '@forum/shared';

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

vi.mock('../../ui/auth/useAuth', () => ({
  useAuth: vi.fn(),
}));

vi.mock('../../ui/auth/AuthenticatedOnly', () => ({
  AuthenticatedOnly: ({ children }: { children: React.ReactNode }) => children,
}));

vi.mock('./AdminUserRestrictionsList', () => ({
  AdminUserRestrictionsList: () => <div>Admin restrictions list</div>,
}));

vi.mock('./AdminUserRestrictionForm', () => ({
  AdminUserRestrictionForm: () => <div>Admin restriction form</div>,
}));

type UseAuthReturn = ReturnType<typeof useAuth>;
type UseAdminUserReturn = ReturnType<typeof useAdminUser>;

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

describe('AdminUserDetailPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useParams).mockReturnValue({ userId: '7' });
    vi.mocked(useAuth).mockReturnValue(createUseAuthMock());
    vi.mocked(useAdminUser).mockReturnValue({
      data: { user: adminUser },
      error: null,
      isLoading: false,
    } as UseAdminUserReturn);
  });

  it('shows admin access required for non-admins', () => {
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

    render(<AdminUserDetailPage />);

    expect(screen.getByText('Admin access required')).toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: 'Back to users' }),
    ).not.toBeInTheDocument();
    expect(useAdminUser).toHaveBeenCalledWith(7, false);
  });

  it('shows invalid state for invalid user id', () => {
    vi.mocked(useParams).mockReturnValue({ userId: 'abc' });

    render(<AdminUserDetailPage />);

    expect(screen.getByText('Invalid user id')).toBeInTheDocument();
    expect(useAdminUser).toHaveBeenCalledWith(null, true);
  });

  it('shows loading state', () => {
    vi.mocked(useAdminUser).mockReturnValue({
      data: undefined,
      error: null,
      isLoading: true,
    } as UseAdminUserReturn);

    render(<AdminUserDetailPage />);

    expect(screen.getByText('Loading user...')).toBeInTheDocument();
  });

  it('shows error state', () => {
    const error: ApiError = {
      error: {
        code: 'not_found',
        message: 'User not found',
        details: {},
      },
    };

    vi.mocked(useAdminUser).mockReturnValue({
      data: undefined,
      error,
      isLoading: false,
    } as UseAdminUserReturn);

    render(<AdminUserDetailPage />);

    expect(screen.getByText('User not found')).toBeInTheDocument();
  });

  it('renders header, restrictions list, and form on success', () => {
    render(<AdminUserDetailPage />);

    expect(
      screen.getByRole('link', { name: 'Back to users' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: adminUser.username }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(`${adminUser.email} · ${adminUser.role}`),
    ).toBeInTheDocument();
    expect(screen.getByText('Admin restrictions list')).toBeInTheDocument();
    expect(screen.getByText('Admin restriction form')).toBeInTheDocument();
  });
});
