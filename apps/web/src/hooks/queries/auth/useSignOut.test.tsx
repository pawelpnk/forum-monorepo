import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiError } from '@forum/shared';
import { useSignOut } from './useSignOut';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { useAuth } from '../../../ui/auth/useAuth';

vi.mock('@forum/shared', () => ({
  signOut: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  rawApi: { client: 'raw' },
}));

vi.mock('../../../ui/auth/useAuth', () => ({
  useAuth: vi.fn(),
}));

import { signOut } from '@forum/shared';

type UseAuthReturn = ReturnType<typeof useAuth>;

const clearSession = vi.fn();

function createUseAuthMock(): UseAuthReturn {
  return {
    user: {
      id: 1,
      email: 'alice@example.com',
      username: 'alice',
      role: 'member',
    },
    status: 'authenticated',
    setSession: vi.fn(),
    setUser: vi.fn(),
    setStatus: vi.fn(),
    clearSession,
  };
}

describe('useSignOut', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useAuth).mockReturnValue(createUseAuthMock());
  });

  it('calls signOut and clears the session on success', async () => {
    const queryClient = createTestQueryClient();
    let data: void;

    vi.mocked(signOut).mockResolvedValue(undefined);

    const { result } = renderHook(() => useSignOut(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      data = await result.current.mutateAsync();
    });

    expect(signOut).toHaveBeenCalledWith({ client: 'raw' });
    expect(data).toBeUndefined();
    expect(clearSession).toHaveBeenCalledOnce();
  });

  it('exposes ApiError and still clears the session on failure', async () => {
    const queryClient = createTestQueryClient();
    const error: ApiError = {
      error: {
        code: 'unauthorized',
        message: 'Session expired',
        details: {},
      },
    };

    vi.mocked(signOut).mockRejectedValue(error);

    const { result } = renderHook(() => useSignOut(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await expect(result.current.mutateAsync()).rejects.toEqual(error);
    });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error).toEqual(error);
    expect(clearSession).toHaveBeenCalledOnce();
  });
});
