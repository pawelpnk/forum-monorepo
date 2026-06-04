import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { User } from '@forum/shared';

const user: User = {
  id: 1,
  email: 'alice@example.com',
  username: 'alice',
  role: 'member',
};

describe('authSession', () => {
  beforeEach(() => {
    vi.resetModules();
    installMemoryStorage();
    localStorage.removeItem('forum.authSession');
  });

  it('stores the access token and user when session is set', async () => {
    const authSession = await import('./authSession');

    authSession.setAuthSession({
      accessToken: 'access-token',
      user,
    });

    expect(localStorage.getItem(authSession.AUTH_SESSION_STORAGE_KEY)).toBe(
      JSON.stringify({
        accessToken: 'access-token',
        user,
      }),
    );
  });

  it('restores access token and user on module boot', async () => {
    const { AUTH_SESSION_STORAGE_KEY } = await import('./authSession');
    vi.resetModules();
    localStorage.setItem(
      AUTH_SESSION_STORAGE_KEY,
      JSON.stringify({
        accessToken: 'stored-token',
        user,
      }),
    );

    const authSession = await import('./authSession');

    expect(authSession.getAccessToken()).toBe('stored-token');
    expect(authSession.getAuthSessionSnapshot()).toMatchObject({
      accessToken: 'stored-token',
      user,
      status: 'idle',
    });
  });

  it('clears the stored token when session is cleared', async () => {
    const authSession = await import('./authSession');

    authSession.setAuthSession({
      accessToken: 'access-token',
      user,
    });
    authSession.clearAuthSession();

    expect(
      localStorage.getItem(authSession.AUTH_SESSION_STORAGE_KEY),
    ).toBeNull();
    expect(authSession.getAuthSessionSnapshot()).toMatchObject({
      accessToken: null,
      user: null,
      status: 'guest',
    });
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
