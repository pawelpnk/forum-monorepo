import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiError, AuthResponse, SignUpRequest } from '@forum/shared';
import { useSignUp } from './useSignUp';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { useAuth } from '../../../ui/auth/useAuth';

vi.mock('@forum/shared', () => ({
  signUp: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  rawApi: { client: 'raw' },
}));

vi.mock('../../../ui/auth/useAuth', () => ({
  useAuth: vi.fn(),
}));

import { signUp } from '@forum/shared';

type UseAuthReturn = ReturnType<typeof useAuth>;

const setSession = vi.fn();

const signUpRequest: SignUpRequest = {
  user: {
    email: 'alice@example.com',
    username: 'alice',
    password: 'password123',
    password_confirmation: 'password123',
  },
};

const authResponse: AuthResponse = {
  access_token: 'access-token',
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
    status: 'guest',
    setSession,
    setUser: vi.fn(),
    setStatus: vi.fn(),
    clearSession: vi.fn(),
  };
}

describe('useSignUp', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useAuth).mockReturnValue(createUseAuthMock());
  });

  it('calls signUp with the request payload and stores the session', async () => {
    const queryClient = createTestQueryClient();
    let data: AuthResponse | undefined;

    vi.mocked(signUp).mockResolvedValue(authResponse);

    const { result } = renderHook(() => useSignUp(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      data = await result.current.mutateAsync(signUpRequest);
    });

    expect(signUp).toHaveBeenCalledWith({ client: 'raw' }, signUpRequest);
    expect(data).toEqual(authResponse);
    expect(setSession).toHaveBeenCalledWith({
      accessToken: 'access-token',
      accessTokenExpiresAt: '2026-06-17T12:15:00.000Z',
      user: authResponse.user,
    });
  });

  it('exposes ApiError from signUp failure', async () => {
    const queryClient = createTestQueryClient();
    const error: ApiError = {
      error: {
        code: 'validation_error',
        message: 'Email has already been taken',
        details: {},
      },
    };

    vi.mocked(signUp).mockRejectedValue(error);

    const { result } = renderHook(() => useSignUp(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await expect(result.current.mutateAsync(signUpRequest)).rejects.toEqual(
        error,
      );
    });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error).toEqual(error);
    expect(setSession).not.toHaveBeenCalled();
  });
});
