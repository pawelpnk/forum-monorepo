import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type {
  ApiError,
  AuthResponse,
  SignInRequest,
  TwoFactorChallengeResponse,
} from '@forum/shared';
import { useSignIn } from './useSignIn';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { useAuth } from '../../../ui/auth/useAuth';

vi.mock('@forum/shared', () => ({
  signIn: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  rawApi: { client: 'raw' },
}));

vi.mock('../../../ui/auth/useAuth', () => ({
  useAuth: vi.fn(),
}));

import { signIn } from '@forum/shared';

type UseAuthReturn = ReturnType<typeof useAuth>;

const setSession = vi.fn();

const signInRequest: SignInRequest = {
  email: 'alice@example.com',
  password: 'password123',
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

describe('useSignIn', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useAuth).mockReturnValue(createUseAuthMock());
  });

  it('calls signIn with the request payload and stores the session', async () => {
    const queryClient = createTestQueryClient();
    let data: AuthResponse | undefined;

    vi.mocked(signIn).mockResolvedValue(authResponse);

    const { result } = renderHook(() => useSignIn(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      data = await result.current.mutateAsync(signInRequest);
    });

    expect(signIn).toHaveBeenCalledWith({ client: 'raw' }, signInRequest);
    expect(data).toEqual(authResponse);
    expect(setSession).toHaveBeenCalledWith({
      accessToken: 'access-token',
      accessTokenExpiresAt: '2026-06-17T12:15:00.000Z',
      user: authResponse.user,
    });
  });

  it('does not store session when sign in requires email 2FA', async () => {
    const queryClient = createTestQueryClient();
    const challengeResponse: TwoFactorChallengeResponse = {
      two_factor_required: true,
      challenge_token: 'challenge-token',
      expires_at: '2026-06-06T12:00:00Z',
    };
    let data: unknown;

    vi.mocked(signIn).mockResolvedValue(challengeResponse);

    const { result } = renderHook(() => useSignIn(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      data = await result.current.mutateAsync(signInRequest);
    });

    expect(data).toEqual(challengeResponse);
    expect(setSession).not.toHaveBeenCalled();
  });

  it('exposes ApiError from signIn failure', async () => {
    const queryClient = createTestQueryClient();
    const error: ApiError = {
      error: {
        code: 'unauthorized',
        message: 'Invalid email or password',
        details: {},
      },
    };

    vi.mocked(signIn).mockRejectedValue(error);

    const { result } = renderHook(() => useSignIn(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await expect(result.current.mutateAsync(signInRequest)).rejects.toEqual(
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
