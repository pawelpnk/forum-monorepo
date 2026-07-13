import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AdminOnly } from './AdminOnly';

vi.mock('./useAuth', () => ({
  useAuth: vi.fn(),
}));

import { useAuth } from './useAuth';

type UseAuthReturn = ReturnType<typeof useAuth>;

function createUseAuthMock(
  overrides: Partial<UseAuthReturn> = {},
): UseAuthReturn {
  return {
    user: null,
    status: 'guest',
    setSession: vi.fn(),
    setUser: vi.fn(),
    setStatus: vi.fn(),
    clearSession: vi.fn(),
    ...overrides,
  };
}

describe('AdminOnly', () => {
  it('renders fallback for authenticated non-admin users', () => {
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        status: 'authenticated',
        user: {
          id: 1,
          email: 'member@example.com',
          username: 'member',
          role: 'member',
        },
      }),
    );

    render(
      <AdminOnly description="Only admins can manage user restrictions.">
        <div>Admin content</div>
      </AdminOnly>,
    );

    expect(screen.getByText('Admin access required')).toBeInTheDocument();
    expect(
      screen.getByText('Only admins can manage user restrictions.'),
    ).toBeInTheDocument();
    expect(screen.queryByText('Admin content')).not.toBeInTheDocument();
  });

  it('renders children for admin users', () => {
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        status: 'authenticated',
        user: {
          id: 2,
          email: 'admin@example.com',
          username: 'admin',
          role: 'admin',
        },
      }),
    );

    render(
      <AdminOnly>
        <div>Admin content</div>
      </AdminOnly>,
    );

    expect(screen.getByText('Admin content')).toBeInTheDocument();
    expect(screen.queryByText('Admin access required')).not.toBeInTheDocument();
  });
});
