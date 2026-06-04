import { render, screen } from '@testing-library/react';
import { StrictMode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { MeResponse } from '@forum/shared';
import { AuthBootstrap } from './AuthBootstrap';

const getAccessTokenMock = vi.hoisted(() => vi.fn());
const setStatusMock = vi.fn();
const setUserMock = vi.fn();
const clearSessionMock = vi.fn();

vi.mock('../../ui/auth/useAuth', () => ({
  useAuth: vi.fn(),
}));

vi.mock('../../hooks/queries/auth/useMe', () => ({
  useMe: vi.fn(),
}));

vi.mock('./authSession', () => ({
  getAccessToken: getAccessTokenMock,
}));

import { useAuth } from '../../ui/auth/useAuth';
import { useMe } from '../../hooks/queries/auth/useMe';

type UseAuthReturn = ReturnType<typeof useAuth>;
type UseMeReturn = ReturnType<typeof useMe>;

const meResponse: MeResponse = {
  user: {
    id: 1,
    email: 'alice@example.com',
    username: 'alice',
    role: 'member',
  },
};

function createUseAuthMock(
  overrides: Partial<UseAuthReturn> = {},
): UseAuthReturn {
  return {
    user: null,
    status: 'idle',
    setSession: vi.fn(),
    setUser: setUserMock,
    setStatus: setStatusMock,
    clearSession: clearSessionMock,
    ...overrides,
  };
}

function createUseMeMock(overrides: Partial<UseMeReturn> = {}): UseMeReturn {
  return {
    data: undefined,
    isError: false,
    isSuccess: false,
    status: 'pending',
    ...overrides,
  } as UseMeReturn;
}

describe('AuthBootstrap', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getAccessTokenMock.mockReturnValue(null);
    vi.mocked(useAuth).mockReturnValue(createUseAuthMock());
    vi.mocked(useMe).mockReturnValue(createUseMeMock());
  });

  it('renders children', () => {
    render(
      <AuthBootstrap>
        <div>App content</div>
      </AuthBootstrap>,
    );

    expect(screen.getByText('App content')).toBeInTheDocument();
  });

  it('clears auth when no stored token exists on boot', () => {
    render(
      <AuthBootstrap>
        <div>App content</div>
      </AuthBootstrap>,
    );

    expect(clearSessionMock).toHaveBeenCalledOnce();
    expect(setStatusMock).not.toHaveBeenCalled();
  });

  it('starts bootstrapping when a stored token exists', () => {
    getAccessTokenMock.mockReturnValue('stored-token');

    render(
      <AuthBootstrap>
        <div>App content</div>
      </AuthBootstrap>,
    );

    expect(setStatusMock).toHaveBeenCalledWith('bootstrapping');
  });

  it('does not start bootstrapping twice in strict mode', () => {
    getAccessTokenMock.mockReturnValue('stored-token');

    render(
      <StrictMode>
        <AuthBootstrap>
          <div>App content</div>
        </AuthBootstrap>
      </StrictMode>,
    );

    expect(setStatusMock).toHaveBeenCalledOnce();
  });

  it('validates the stored token while bootstrapping', () => {
    getAccessTokenMock.mockReturnValue('stored-token');
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({ status: 'bootstrapping' }),
    );

    render(
      <AuthBootstrap>
        <div>App content</div>
      </AuthBootstrap>,
    );

    expect(useMe).toHaveBeenCalledWith(true);
  });

  it('restores the authenticated user when token validation succeeds', () => {
    getAccessTokenMock.mockReturnValue('stored-token');
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({ status: 'bootstrapping' }),
    );
    vi.mocked(useMe).mockReturnValue(
      createUseMeMock({
        data: meResponse,
        isSuccess: true,
        status: 'success',
      }),
    );

    render(
      <AuthBootstrap>
        <div>App content</div>
      </AuthBootstrap>,
    );

    expect(setUserMock).toHaveBeenCalledWith(meResponse.user);
  });

  it('clears auth when token validation fails', () => {
    getAccessTokenMock.mockReturnValue('stored-token');
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({ status: 'bootstrapping' }),
    );
    vi.mocked(useMe).mockReturnValue(
      createUseMeMock({
        isError: true,
        status: 'error',
      }),
    );

    render(
      <AuthBootstrap>
        <div>App content</div>
      </AuthBootstrap>,
    );

    expect(clearSessionMock).toHaveBeenCalledOnce();
  });
});
