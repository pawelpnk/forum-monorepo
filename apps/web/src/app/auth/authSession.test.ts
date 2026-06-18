import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mock } from 'vitest';
import type { User } from '@forum/shared';

const user: User = {
  id: 1,
  email: 'alice@example.com',
  username: 'alice',
  role: 'member',
};

describe('authSession', () => {
  let localStorageMock: StorageMock;
  let sessionStorageMock: StorageMock;

  beforeEach(() => {
    vi.resetModules();
    localStorageMock = installMemoryStorage('localStorage');
    sessionStorageMock = installMemoryStorage('sessionStorage');
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('stores the access token, expiration, and user in memory only', async () => {
    const authSession = await import('./authSession');
    const expiresAt = '2026-06-17T12:00:00.000Z';

    authSession.setAuthSession({
      accessToken: 'access-token',
      accessTokenExpiresAt: expiresAt,
      user,
    });

    expect(authSession.getAuthSessionSnapshot()).toMatchObject({
      accessToken: 'access-token',
      accessTokenExpiresAt: Date.parse(expiresAt),
      user,
      status: 'authenticated',
    });
    expect(authSession.getAccessToken()).toBe('access-token');
    expect(localStorageMock.setItem).not.toHaveBeenCalled();
    expect(sessionStorageMock.setItem).not.toHaveBeenCalled();
  });

  it('does not restore access token or user from browser storage', async () => {
    localStorage.setItem(
      'forum.authSession',
      JSON.stringify({
        accessToken: 'stored-token',
        accessTokenExpiresAt: '2026-06-17T12:00:00.000Z',
        user,
      }),
    );
    sessionStorage.setItem('forum.authSession', 'also-stored');
    vi.clearAllMocks();

    const authSession = await import('./authSession');

    expect(authSession.getAuthSessionSnapshot()).toMatchObject({
      accessToken: null,
      accessTokenExpiresAt: null,
      user: null,
      status: 'idle',
    });
    expect(localStorageMock.getItem).not.toHaveBeenCalled();
    expect(sessionStorageMock.getItem).not.toHaveBeenCalled();
  });

  it('uses a 60 second refresh margin', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-06-17T12:00:00.000Z'));
    const authSession = await import('./authSession');

    authSession.setAuthSession({
      accessToken: 'access-token',
      accessTokenExpiresAt: new Date(Date.now() + 61_000).toISOString(),
      user,
    });
    expect(authSession.shouldRefreshAccessToken()).toBe(false);

    authSession.setAuthSession({
      accessToken: 'access-token',
      accessTokenExpiresAt: new Date(Date.now() + 60_000).toISOString(),
      user,
    });
    expect(authSession.shouldRefreshAccessToken()).toBe(true);
  });

  it('clears the in-memory token, expiration, and user', async () => {
    const authSession = await import('./authSession');

    authSession.setAuthSession({
      accessToken: 'access-token',
      accessTokenExpiresAt: '2026-06-17T12:00:00.000Z',
      user,
    });
    authSession.clearAuthSession();

    expect(authSession.getAuthSessionSnapshot()).toMatchObject({
      accessToken: null,
      accessTokenExpiresAt: null,
      user: null,
      status: 'guest',
    });
    expect(localStorageMock.removeItem).not.toHaveBeenCalled();
    expect(sessionStorageMock.removeItem).not.toHaveBeenCalled();
  });
});

type StorageMock = Storage & {
  getItem: Mock<(key: string) => string | null>;
  setItem: Mock<(key: string, value: string) => void>;
  removeItem: Mock<(key: string) => void>;
};

function installMemoryStorage(name: 'localStorage' | 'sessionStorage') {
  const items = new Map<string, string>();
  const storage = {
    get length() {
      return items.size;
    },
    clear: vi.fn(() => {
      items.clear();
    }),
    getItem: vi.fn((key: string) => items.get(key) ?? null),
    key: vi.fn((index: number) => Array.from(items.keys())[index] ?? null),
    removeItem: vi.fn((key: string) => {
      items.delete(key);
    }),
    setItem: vi.fn((key: string, value: string) => {
      items.set(key, value);
    }),
  } satisfies StorageMock;

  Object.defineProperty(window, name, {
    configurable: true,
    value: storage,
  });

  return storage;
}
