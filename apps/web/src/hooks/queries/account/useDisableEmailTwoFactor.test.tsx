import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { disableEmailTwoFactor } from '@forum/shared';
import { useDisableEmailTwoFactor } from './useDisableEmailTwoFactor';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { useAuth } from '../../../ui/auth/useAuth';

vi.mock('@forum/shared', () => ({
  disableEmailTwoFactor: vi.fn(),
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
    email_two_factor_enabled: false,
  },
};

describe('useDisableEmailTwoFactor', () => {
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

  it('disables email 2FA and updates authenticated user state', async () => {
    const queryClient = createTestQueryClient();

    vi.mocked(disableEmailTwoFactor).mockResolvedValue(response);

    const { result } = renderHook(() => useDisableEmailTwoFactor(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({ password: 'password123' });
    });

    expect(disableEmailTwoFactor).toHaveBeenCalledWith(
      {},
      {
        two_factor: {
          password: 'password123',
        },
      },
    );
    expect(setUser).toHaveBeenCalledWith(response.user);
    expect(queryClient.getQueryData(['me'])).toEqual(response);
  });
});
