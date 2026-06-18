import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiError, RefreshResponse } from '@forum/shared';
import { useRefreshSession } from './useRefreshSession';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { useAuth } from '../../../ui/auth/useAuth';

vi.mock('../../../app/api', () => ({
  refreshAuthSession: vi.fn(),
}));

vi.mock('../../../ui/auth/useAuth', () => ({
  useAuth: vi.fn(),
}));

import { refreshAuthSession } from '../../../app/api';

type UseAuthReturn = ReturnType<typeof useAuth>;

const setSession = vi.fn();
const clearSession = vi.fn();

const refreshResponse: RefreshResponse = {
  access_token: 'refreshed-access-token',
  expires_at: '2026-06-17T12:15:00.000Z',
  user: {
    id: 1,
    email: 'alice@example.com',
    username: 'alice',
    role: 'member',
  },
};

function createUseAuthMock(): UseAuthReturn {
  return {
    user: null,
    status: 'bootstrapping',
    setSession,
    setUser: vi.fn(),
    setStatus: vi.fn(),
    clearSession,
  };
}

describe('useRefreshSession', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useAuth).mockReturnValue(createUseAuthMock());
  });

  it('calls refreshSession with the raw API client and stores the session', async () => {
    const queryClient = createTestQueryClient();
    let data: RefreshResponse | undefined;

    vi.mocked(refreshAuthSession).mockResolvedValue(refreshResponse);

    const { result } = renderHook(() => useRefreshSession(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      data = await result.current.mutateAsync();
    });

    expect(refreshAuthSession).toHaveBeenCalledOnce();
    expect(data).toEqual(refreshResponse);
    expect(setSession).toHaveBeenCalledWith({
      accessToken: 'refreshed-access-token',
      accessTokenExpiresAt: '2026-06-17T12:15:00.000Z',
      user: refreshResponse.user,
    });
    expect(clearSession).not.toHaveBeenCalled();
  });

  it('exposes ApiError and clears the session on refresh failure', async () => {
    const queryClient = createTestQueryClient();
    const error: ApiError = {
      error: {
        code: 'unauthorized',
        message: 'Refresh token expired',
        details: {},
      },
    };

    vi.mocked(refreshAuthSession).mockRejectedValue(error);

    const { result } = renderHook(() => useRefreshSession(), {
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
    expect(setSession).not.toHaveBeenCalled();
  });
});
