import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { verifyTwoFactor } from '@forum/shared';
import { useVerifyTwoFactor } from './useVerifyTwoFactor';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { useAuth } from '../../../ui/auth/useAuth';

vi.mock('@forum/shared', () => ({
  verifyTwoFactor: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

vi.mock('../../../ui/auth/useAuth', () => ({
  useAuth: vi.fn(),
}));

const setSession = vi.fn();

const authResponse = {
  access_token: 'access-token',
  user: {
    id: 1,
    email: 'alice@example.com',
    username: 'alice',
    role: 'member' as const,
    email_two_factor_enabled: true,
  },
};

describe('useVerifyTwoFactor', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useAuth).mockReturnValue({
      user: null,
      status: 'guest',
      setSession,
      setUser: vi.fn(),
      setStatus: vi.fn(),
      clearSession: vi.fn(),
    });
  });

  it('verifies code and stores authenticated session', async () => {
    const queryClient = createTestQueryClient();

    vi.mocked(verifyTwoFactor).mockResolvedValue(authResponse);

    const { result } = renderHook(() => useVerifyTwoFactor(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({
        challengeToken: 'challenge-token',
        code: '123456',
      });
    });

    expect(verifyTwoFactor).toHaveBeenCalledWith(
      {},
      {
        two_factor: {
          challenge_token: 'challenge-token',
          code: '123456',
        },
      },
    );
    expect(setSession).toHaveBeenCalledWith({
      accessToken: 'access-token',
      user: authResponse.user,
    });
  });
});
