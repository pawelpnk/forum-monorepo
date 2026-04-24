import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GuestOnly } from './GuestOnly';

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

describe('GuestOnly', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders children for guest', () => {
    vi.mocked(useAuth).mockReturnValue(createUseAuthMock({ status: 'guest' }));

    render(
      <GuestOnly>
        <div>Guest content</div>
      </GuestOnly>,
    );

    expect(screen.getByText('Guest content')).toBeInTheDocument();
    expect(navigateMock).not.toHaveBeenCalled();
  });

  it('redirects authenticated user and does not render children', () => {
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        status: 'authenticated',
        user: {
          id: 1,
          email: 'test@example.com',
          username: 'tester',
        },
      }),
    );

    render(
      <GuestOnly>
        <div>Guest content</div>
      </GuestOnly>,
    );

    expect(navigateMock).toHaveBeenCalledWith({ to: '/categories' });
    expect(screen.queryByText('Guest content')).not.toBeInTheDocument();
  });

  it('renders children while bootstrapping', () => {
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({ status: 'bootstrapping' }),
    );

    render(
      <GuestOnly>
        <div>Guest content</div>
      </GuestOnly>,
    );

    expect(screen.getByText('Guest content')).toBeInTheDocument();
    expect(navigateMock).not.toHaveBeenCalled();
  });

  it('renders children while idle', () => {
    vi.mocked(useAuth).mockReturnValue(createUseAuthMock({ status: 'idle' }));

    render(
      <GuestOnly>
        <div>Guest content</div>
      </GuestOnly>,
    );

    expect(screen.getByText('Guest content')).toBeInTheDocument();
    expect(navigateMock).not.toHaveBeenCalled();
  });
});
