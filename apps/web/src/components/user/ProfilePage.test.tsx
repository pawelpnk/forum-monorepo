import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ProfilePage } from './ProfilePage';

vi.mock('../../ui/auth/useAuth', () => ({
  useAuth: vi.fn(),
}));

vi.mock('../../ui/auth/AuthenticatedOnly', () => ({
  AuthenticatedOnly: ({ children }: { children: React.ReactNode }) => (
    <>{children}</>
  ),
}));

import { useAuth } from '../../ui/auth/useAuth';

type UseAuthReturn = ReturnType<typeof useAuth>;

function createUseAuthMock(
  overrides: Partial<UseAuthReturn> = {},
): UseAuthReturn {
  return {
    user: {
      id: 1,
      email: 'test@example.com',
      username: 'tester',
    },
    status: 'authenticated',
    setSession: vi.fn(),
    setUser: vi.fn(),
    setStatus: vi.fn(),
    clearSession: vi.fn(),
    ...overrides,
  };
}

describe('ProfilePage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useAuth).mockReturnValue(createUseAuthMock());
  });

  it('renders profile heading and description', () => {
    render(<ProfilePage />);

    expect(
      screen.getByRole('heading', { name: 'Profile' }),
    ).toBeInTheDocument();

    expect(screen.getByText('Your account details.')).toBeInTheDocument();
  });

  it('renders authenticated user details', () => {
    render(<ProfilePage />);

    expect(screen.getByText('Username')).toBeInTheDocument();
    expect(screen.getByText('tester')).toBeInTheDocument();

    expect(screen.getByText('Email')).toBeInTheDocument();
    expect(screen.getByText('test@example.com')).toBeInTheDocument();
  });

  it('does not render user fields when user is missing', () => {
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        user: null,
      }),
    );

    render(<ProfilePage />);

    expect(
      screen.getByRole('heading', { name: 'Profile' }),
    ).toBeInTheDocument();
    expect(screen.queryByText('Username')).not.toBeInTheDocument();
    expect(screen.queryByText('Email')).not.toBeInTheDocument();
  });
});
