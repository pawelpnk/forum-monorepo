import { render, screen, waitFor } from '@testing-library/react';
import { StrictMode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { MeResponse } from '@forum/shared';
import { AuthBootstrap } from './AuthBootstrap';

const getAccessTokenMock = vi.hoisted(() => vi.fn());
const getMeMock = vi.hoisted(() => vi.fn());
const refreshAuthSessionMock = vi.hoisted(() => vi.fn());
const setStatusMock = vi.fn();
const setUserMock = vi.fn();
const clearSessionMock = vi.fn();

vi.mock('../../ui/auth/useAuth', () => ({
  useAuth: vi.fn(),
}));

vi.mock('@forum/shared', () => ({
  getMe: getMeMock,
}));

vi.mock('../api', () => ({
  api: {},
  refreshAuthSession: refreshAuthSessionMock,
}));

vi.mock('./authSession', () => ({
  getAccessToken: getAccessTokenMock,
}));

import { useAuth } from '../../ui/auth/useAuth';

type UseAuthReturn = ReturnType<typeof useAuth>;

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

describe('AuthBootstrap', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getAccessTokenMock.mockReturnValue(null);
    getMeMock.mockResolvedValue(meResponse);
    refreshAuthSessionMock.mockResolvedValue({
      access_token: 'refreshed-token',
      user: meResponse.user,
    });
    vi.mocked(useAuth).mockReturnValue(createUseAuthMock());
  });

  it('renders children', () => {
    render(
      <AuthBootstrap>
        <div>App content</div>
      </AuthBootstrap>,
    );

    expect(screen.getByText('App content')).toBeInTheDocument();
  });

  it('starts bootstrapping when no stored token exists', () => {
    render(
      <AuthBootstrap>
        <div>App content</div>
      </AuthBootstrap>,
    );

    expect(setStatusMock).toHaveBeenCalledWith('bootstrapping');
    expect(clearSessionMock).not.toHaveBeenCalled();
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

  it('validates the stored token while bootstrapping', async () => {
    getAccessTokenMock.mockReturnValue('stored-token');
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({ status: 'bootstrapping' }),
    );

    render(
      <AuthBootstrap>
        <div>App content</div>
      </AuthBootstrap>,
    );

    await waitFor(() => {
      expect(getMeMock).toHaveBeenCalledWith({});
    });
    expect(refreshAuthSessionMock).not.toHaveBeenCalled();
  });

  it('restores the authenticated user when token validation succeeds', async () => {
    getAccessTokenMock.mockReturnValue('stored-token');
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({ status: 'bootstrapping' }),
    );
    getMeMock.mockResolvedValue(meResponse);

    render(
      <AuthBootstrap>
        <div>App content</div>
      </AuthBootstrap>,
    );

    await waitFor(() => {
      expect(setUserMock).toHaveBeenCalledWith(meResponse.user);
    });
  });

  it('refreshes once when no access token exists while bootstrapping', async () => {
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({ status: 'bootstrapping' }),
    );

    render(
      <StrictMode>
        <AuthBootstrap>
          <div>App content</div>
        </AuthBootstrap>
      </StrictMode>,
    );

    await waitFor(() => {
      expect(refreshAuthSessionMock).toHaveBeenCalledOnce();
    });
    expect(getMeMock).not.toHaveBeenCalled();
  });

  it('clears auth when token validation fails', async () => {
    getAccessTokenMock.mockReturnValue('stored-token');
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({ status: 'bootstrapping' }),
    );
    getMeMock.mockRejectedValue(new Error('Expired token'));

    render(
      <AuthBootstrap>
        <div>App content</div>
      </AuthBootstrap>,
    );

    await waitFor(() => {
      expect(clearSessionMock).toHaveBeenCalledOnce();
    });
  });

  it('clears auth when refresh fails without retrying', async () => {
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({ status: 'bootstrapping' }),
    );
    refreshAuthSessionMock.mockRejectedValue(new Error('Refresh failed'));

    render(
      <StrictMode>
        <AuthBootstrap>
          <div>App content</div>
        </AuthBootstrap>
      </StrictMode>,
    );

    await waitFor(() => {
      expect(clearSessionMock).toHaveBeenCalledOnce();
    });
    expect(refreshAuthSessionMock).toHaveBeenCalledOnce();
  });
});
