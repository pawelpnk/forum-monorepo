import { beforeEach, describe, expect, it, vi } from 'vitest';

const createApiClientMock = vi.fn();
const refreshSessionMock = vi.fn();
const isApiErrorMock = vi.fn();

vi.mock('@forum/shared', () => ({
  createApiClient: createApiClientMock,
  isApiError: isApiErrorMock,
  refreshSession: refreshSessionMock,
}));

describe('app api integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
    installMemoryStorage();
    localStorage.removeItem('forum.authSession');
    isApiErrorMock.mockReturnValue(false);
  });

  it('refresh-on-401 updates auth state', async () => {
    const rawClient = { client: 'raw' };
    const appClient = { client: 'app' };

    createApiClientMock
      .mockReturnValueOnce(rawClient)
      .mockReturnValueOnce(appClient);

    const authSession = await import('./auth/authSession');
    authSession.clearAuthSession();
    refreshSessionMock.mockResolvedValue({
      user: { id: 1, email: 'test@example.com', username: 'tester' },
      access_token: 'fresh-token',
    });

    await import('./api');

    const apiArgs = createApiClientMock.mock.calls[1]?.[0] as {
      onUnauthorized?: () => Promise<string | null>;
    };

    await expect(apiArgs.onUnauthorized?.()).resolves.toBe('fresh-token');
    expect(authSession.getAuthSessionSnapshot()).toMatchObject({
      accessToken: 'fresh-token',
      user: { id: 1, email: 'test@example.com', username: 'tester' },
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
      user: { id: 1, email: 'test@example.com', username: 'tester' },
    });
    refreshSessionMock.mockRejectedValue(new Error('Refresh failed'));

    await import('./api');

    const apiArgs = createApiClientMock.mock.calls[1]?.[0] as {
      onUnauthorized?: () => Promise<string | null>;
    };

    await expect(apiArgs.onUnauthorized?.()).resolves.toBeNull();
    expect(authSession.getAuthSessionSnapshot()).toMatchObject({
      accessToken: null,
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
    refreshSessionMock.mockResolvedValue({
      user: { id: 1, email: 'test@example.com', username: 'tester' },
      access_token: 'fresh-token',
    });

    await import('./api');

    const apiArgs = createApiClientMock.mock.calls[1]?.[0] as {
      onUnauthorized?: () => Promise<string | null>;
    };

    await apiArgs.onUnauthorized?.();

    expect(refreshSessionMock).toHaveBeenCalledWith(rawClient);
    expect(refreshSessionMock).not.toHaveBeenCalledWith(appClient);
  });

  it('deduplicates concurrent refresh session attempts', async () => {
    const rawClient = { client: 'raw' };
    const appClient = { client: 'app' };
    let resolveRefresh:
      | ((value: { access_token: string; user: null }) => void)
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

    resolveRefresh?.({ access_token: 'fresh-token', user: null });

    await expect(Promise.all([firstRefresh, secondRefresh])).resolves.toEqual([
      { access_token: 'fresh-token', user: null },
      { access_token: 'fresh-token', user: null },
    ]);
  });

  it('app client reads restored access token from storage', async () => {
    const rawClient = { client: 'raw' };
    const appClient = { client: 'app' };
    const authSession = await import('./auth/authSession');

    vi.resetModules();
    localStorage.setItem(
      authSession.AUTH_SESSION_STORAGE_KEY,
      JSON.stringify({
        accessToken: 'stored-token',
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

    expect(apiArgs.getAccessToken?.()).toBe('stored-token');
  });
});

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
