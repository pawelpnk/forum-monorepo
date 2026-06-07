import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthenticatedOnly } from './AuthenticatedOnly';

const navigateMock = vi.fn();

vi.mock('@tanstack/react-router', () => ({
  useNavigate: () => navigateMock,
}));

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

describe('AuthenticatedOnly', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders children for authenticated user', () => {
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        status: 'authenticated',
        user: {
          id: 1,
          email: 'test@example.com',
          username: 'tester',
          role: 'member',
        },
      }),
    );

    render(
      <AuthenticatedOnly>
        <div>Protected content</div>
      </AuthenticatedOnly>,
    );

    expect(screen.getByText('Protected content')).toBeInTheDocument();
    expect(navigateMock).not.toHaveBeenCalled();
  });

  it('redirects guest user to sign in and does not render children', () => {
    vi.mocked(useAuth).mockReturnValue(createUseAuthMock({ status: 'guest' }));

    render(
      <AuthenticatedOnly>
        <div>Protected content</div>
      </AuthenticatedOnly>,
    );

    expect(navigateMock).toHaveBeenCalledWith({ to: '/sign_in' });
    expect(screen.queryByText('Protected content')).not.toBeInTheDocument();
  });

  it('does not render protected content unless auth status is authenticated', () => {
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        status: 'guest',
        user: {
          id: 1,
          email: 'test@example.com',
          username: 'tester',
          role: 'member',
        },
      }),
    );

    render(
      <AuthenticatedOnly>
        <div>Protected content</div>
      </AuthenticatedOnly>,
    );

    expect(screen.queryByText('Protected content')).not.toBeInTheDocument();
  });

  it('renders loading state while bootstrapping', () => {
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({ status: 'bootstrapping' }),
    );

    render(
      <AuthenticatedOnly>
        <div>Protected content</div>
      </AuthenticatedOnly>,
    );

    expect(screen.getByText('Loading session...')).toBeInTheDocument();
    expect(screen.queryByText('Protected content')).not.toBeInTheDocument();
    expect(navigateMock).not.toHaveBeenCalled();
  });

  it('renders loading state while idle', () => {
    vi.mocked(useAuth).mockReturnValue(createUseAuthMock({ status: 'idle' }));

    render(
      <AuthenticatedOnly>
        <div>Protected content</div>
      </AuthenticatedOnly>,
    );

    expect(screen.getByText('Loading session...')).toBeInTheDocument();
    expect(screen.queryByText('Protected content')).not.toBeInTheDocument();
    expect(navigateMock).not.toHaveBeenCalled();
  });
});
