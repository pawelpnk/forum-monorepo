import { beforeEach, describe, expect, it, vi } from 'vitest';

const createApiClientMock = vi.fn();
const refreshSessionMock = vi.fn();
const isApiErrorMock = vi.fn();
const signOutMock = vi.fn();

vi.mock('@forum/shared', () => ({
  createApiClient: createApiClientMock,
  isApiError: isApiErrorMock,
  refreshSession: refreshSessionMock,
  signOut: signOutMock,
}));

describe('app api integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
    installMemoryStorage();
    isApiErrorMock.mockReturnValue(false);
    signOutMock.mockResolvedValue(undefined);
  });

  it('refresh callback updates auth state', async () => {
    const rawClient = { client: 'raw' };
    const appClient = { client: 'app' };

    createApiClientMock
      .mockReturnValueOnce(rawClient)
      .mockReturnValueOnce(appClient);

    const authSession = await import('./auth/authSession');
    authSession.clearAuthSession();
    refreshSessionMock.mockResolvedValue(authResponse('fresh-token'));

    await import('./api');

    const apiArgs = createApiClientMock.mock.calls[1]?.[0] as {
      refreshAccessToken?: () => Promise<string | null>;
    };

    await expect(apiArgs.refreshAccessToken?.()).resolves.toBe('fresh-token');
    expect(authSession.getAuthSessionSnapshot()).toMatchObject({
      accessToken: 'fresh-token',
      accessTokenExpiresAt: Date.parse('2026-06-17T12:15:00.000Z'),
      user: testUser(),
      status: 'authenticated',
    });
  });

  it('refresh failure clears auth state', async () => {
    const rawClient = { client: 'raw' };
    const appClient = { client: 'app' };

    createApiClientMock
      .mockReturnValueOnce(rawClient)
      .mockReturnValueOnce(appClient);

    const authSession = await import('./auth/authSession');
    authSession.setAuthSession({
      accessToken: 'old-token',
      accessTokenExpiresAt: '2026-06-17T12:15:00.000Z',
      user: testUser(),
    });
    refreshSessionMock.mockRejectedValue(new Error('Refresh failed'));

    await import('./api');

    const apiArgs = createApiClientMock.mock.calls[1]?.[0] as {
      refreshAccessToken?: () => Promise<string | null>;
    };

    await expect(apiArgs.refreshAccessToken?.()).rejects.toThrow(
      'Refresh failed',
    );
    expect(authSession.getAuthSessionSnapshot()).toMatchObject({
      accessToken: null,
      accessTokenExpiresAt: null,
      user: null,
      status: 'guest',
    });
  });

  it('refresh uses rawApi, not auto-refresh api', async () => {
    const rawClient = { client: 'raw' };
    const appClient = { client: 'app' };

    createApiClientMock
      .mockReturnValueOnce(rawClient)
      .mockReturnValueOnce(appClient);
    refreshSessionMock.mockResolvedValue(authResponse('fresh-token'));

    await import('./api');

    const apiArgs = createApiClientMock.mock.calls[1]?.[0] as {
      refreshAccessToken?: () => Promise<string | null>;
    };

    await apiArgs.refreshAccessToken?.();

    expect(refreshSessionMock).toHaveBeenCalledWith(rawClient);
    expect(refreshSessionMock).not.toHaveBeenCalledWith(appClient);
  });

  it('deduplicates concurrent refresh session attempts', async () => {
    const rawClient = { client: 'raw' };
    const appClient = { client: 'app' };
    let resolveRefresh:
      | ((
          value: {
            access_token: string;
            expires_at: string;
            user: null;
          },
        ) => void)
      | undefined;

    createApiClientMock
      .mockReturnValueOnce(rawClient)
      .mockReturnValueOnce(appClient);
    refreshSessionMock.mockReturnValue(
      new Promise((resolve) => {
        resolveRefresh = resolve;
      }),
    );

    const { refreshAuthSession } = await import('./api');

    const firstRefresh = refreshAuthSession();
    const secondRefresh = refreshAuthSession();

    expect(refreshSessionMock).toHaveBeenCalledOnce();

    resolveRefresh?.({
      ...authResponse('fresh-token'),
      user: null,
    });

    await expect(Promise.all([firstRefresh, secondRefresh])).resolves.toEqual([
      { ...authResponse('fresh-token'), user: null },
      { ...authResponse('fresh-token'), user: null },
    ]);
  });

  it('app client does not restore access token from storage', async () => {
    const rawClient = { client: 'raw' };
    const appClient = { client: 'app' };

    vi.resetModules();
    localStorage.setItem(
      'forum.authSession',
      JSON.stringify({
        accessToken: 'stored-token',
        accessTokenExpiresAt: '2026-06-17T12:15:00.000Z',
        user: null,
      }),
    );
    createApiClientMock
      .mockReturnValueOnce(rawClient)
      .mockReturnValueOnce(appClient);

    await import('./api');

    const apiArgs = createApiClientMock.mock.calls[1]?.[0] as {
      getAccessToken?: () => string | null;
    };

    expect(apiArgs.getAccessToken?.()).toBeNull();
  });

  it('handles account_banned from the global app api error hook', async () => {
    const rawClient = { client: 'raw' };
    const appClient = { client: 'app' };
    const error = accountBannedError();

    isApiErrorMock.mockReturnValue(true);
    createApiClientMock
      .mockReturnValueOnce(rawClient)
      .mockReturnValueOnce(appClient);

    const authSession = await import('./auth/authSession');
    authSession.setAuthSession({
      accessToken: 'old-token',
      accessTokenExpiresAt: '2026-06-17T12:15:00.000Z',
      user: testUser(),
    });

    await import('./api');

    const apiArgs = createApiClientMock.mock.calls[1]?.[0] as {
      onApiError?: (error: unknown) => void | Promise<void>;
    };

    await apiArgs.onApiError?.(error);

    expect(createApiClientMock.mock.calls[0]?.[0]).toEqual({
      baseUrl: '/api',
    });
    expect(signOutMock).toHaveBeenCalledWith(rawClient);
    expect(authSession.getAuthSessionSnapshot()).toMatchObject({
      accessToken: null,
      accessTokenExpiresAt: null,
      user: null,
      status: 'guest',
    });

    const restrictionNoticeStore =
      await import('../ui/restrictions/restrictionNoticeStore');
    expect(restrictionNoticeStore.getRestrictionNoticeSnapshot()).toEqual({
      kind: 'login_ban',
      reason: 'Policy violation',
      expires_at: null,
      permanent: true,
      blocked_areas: [],
    });
  });

  it('clears auth state when account_banned sign out fails', async () => {
    const rawClient = { client: 'raw' };
    const appClient = { client: 'app' };

    isApiErrorMock.mockReturnValue(true);
    signOutMock.mockRejectedValue(new Error('sign out failed'));
    createApiClientMock
      .mockReturnValueOnce(rawClient)
      .mockReturnValueOnce(appClient);

    const authSession = await import('./auth/authSession');
    authSession.setAuthSession({
      accessToken: 'old-token',
      accessTokenExpiresAt: '2026-06-17T12:15:00.000Z',
      user: testUser(),
    });

    await import('./api');

    const apiArgs = createApiClientMock.mock.calls[1]?.[0] as {
      onApiError?: (error: unknown) => void | Promise<void>;
    };

    await expect(apiArgs.onApiError?.(accountBannedError())).resolves.toBe(
      undefined,
    );
    expect(signOutMock).toHaveBeenCalledWith(rawClient);
    expect(authSession.getAuthSessionSnapshot()).toMatchObject({
      accessToken: null,
      accessTokenExpiresAt: null,
      user: null,
      status: 'guest',
    });
  });

  it('deduplicates concurrent account_banned sign out attempts', async () => {
    const rawClient = { client: 'raw' };
    const appClient = { client: 'app' };
    let resolveSignOut: (() => void) | undefined;

    isApiErrorMock.mockReturnValue(true);
    signOutMock.mockReturnValue(
      new Promise<void>((resolve) => {
        resolveSignOut = resolve;
      }),
    );
    createApiClientMock
      .mockReturnValueOnce(rawClient)
      .mockReturnValueOnce(appClient);

    await import('./api');

    const apiArgs = createApiClientMock.mock.calls[1]?.[0] as {
      onApiError?: (error: unknown) => void | Promise<void>;
    };
    const firstSignOut = apiArgs.onApiError?.(accountBannedError());
    const secondSignOut = apiArgs.onApiError?.(accountBannedError());

    expect(signOutMock).toHaveBeenCalledOnce();

    resolveSignOut?.();

    await expect(Promise.all([firstSignOut, secondSignOut])).resolves.toEqual([
      undefined,
      undefined,
    ]);
  });

  it('signs out when refresh returns account_banned', async () => {
    const rawClient = { client: 'raw' };
    const appClient = { client: 'app' };
    const error = accountBannedError();

    isApiErrorMock.mockReturnValue(true);
    createApiClientMock
      .mockReturnValueOnce(rawClient)
      .mockReturnValueOnce(appClient);
    refreshSessionMock.mockRejectedValue(error);

    const authSession = await import('./auth/authSession');
    authSession.setAuthSession({
      accessToken: 'old-token',
      accessTokenExpiresAt: '2026-06-17T12:15:00.000Z',
      user: testUser(),
    });

    const { refreshAuthSession } = await import('./api');

    await expect(refreshAuthSession()).rejects.toEqual(error);
    expect(refreshSessionMock).toHaveBeenCalledWith(rawClient);
    expect(signOutMock).toHaveBeenCalledWith(rawClient);
    expect(authSession.getAuthSessionSnapshot()).toMatchObject({
      accessToken: null,
      accessTokenExpiresAt: null,
      user: null,
      status: 'guest',
    });
  });
});

function accountBannedError() {
  return {
    error: {
      code: 'account_banned',
      message: 'Your account is banned',
      details: {
        kind: 'login_ban',
        reason: 'Policy violation',
        expires_at: null,
        permanent: true,
      },
    },
  };
}

function authResponse(accessToken: string) {
  return {
    user: testUser(),
    access_token: accessToken,
    expires_at: '2026-06-17T12:15:00.000Z',
  };
}

function testUser() {
  return {
    id: 1,
    email: 'test@example.com',
    username: 'tester',
    role: 'member' as const,
  };
}

function installMemoryStorage() {
  const items = new Map<string, string>();
  const storage: Storage = {
    get length() {
      return items.size;
    },
    clear() {
      items.clear();
    },
    getItem(key) {
      return items.get(key) ?? null;
    },
    key(index) {
      return Array.from(items.keys())[index] ?? null;
    },
    removeItem(key) {
      items.delete(key);
    },
    setItem(key, value) {
      items.set(key, value);
    },
  };

  Object.defineProperty(window, 'localStorage', {
    configurable: true,
    value: storage,
  });
}
