import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { confirmEmailTwoFactor } from '@forum/shared';
import { useConfirmEmailTwoFactor } from './useConfirmEmailTwoFactor';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { useAuth } from '../../../ui/auth/useAuth';

vi.mock('@forum/shared', () => ({
  confirmEmailTwoFactor: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

vi.mock('../../../ui/auth/useAuth', () => ({
  useAuth: vi.fn(),
}));

const setUser = vi.fn();

const response = {
  user: {
    id: 1,
    email: 'alice@example.com',
    username: 'alice',
    role: 'member' as const,
    email_two_factor_enabled: true,
  },
};

describe('useConfirmEmailTwoFactor', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useAuth).mockReturnValue({
      user: null,
      status: 'authenticated',
      setSession: vi.fn(),
      setUser,
      setStatus: vi.fn(),
      clearSession: vi.fn(),
    });
  });

  it('confirms email 2FA and updates authenticated user state', async () => {
    const queryClient = createTestQueryClient();

    vi.mocked(confirmEmailTwoFactor).mockResolvedValue(response);

    const { result } = renderHook(() => useConfirmEmailTwoFactor(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({
        challengeToken: 'challenge-token',
        code: '123456',
      });
    });

    expect(confirmEmailTwoFactor).toHaveBeenCalledWith(
      {},
      {
        two_factor: {
          challenge_token: 'challenge-token',
          code: '123456',
        },
      },
    );
    expect(setUser).toHaveBeenCalledWith(response.user);
    expect(queryClient.getQueryData(['me'])).toEqual(response);
  });
});
