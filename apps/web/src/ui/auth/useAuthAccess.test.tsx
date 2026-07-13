import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useAuthAccess } from './useAuthAccess';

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

describe('useAuthAccess', () => {
  it('returns guest access flags', () => {
    vi.mocked(useAuth).mockReturnValue(createUseAuthMock());

    const { result } = renderHook(() => useAuthAccess());

    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.isAdmin).toBe(false);
    expect(result.current.user).toBeNull();
    expect(result.current.status).toBe('guest');
  });

  it('returns authenticated non-admin access flags', () => {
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

    const { result } = renderHook(() => useAuthAccess());

    expect(result.current.isAuthenticated).toBe(true);
    expect(result.current.isAdmin).toBe(false);
  });

  it('returns authenticated admin access flags', () => {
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

    const { result } = renderHook(() => useAuthAccess());

    expect(result.current.isAuthenticated).toBe(true);
    expect(result.current.isAdmin).toBe(true);
  });
});
