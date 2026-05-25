import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { deleteAvatar } from '@forum/shared';
import { useDeleteAvatar } from './useDeleteAvatar';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { useAuth } from '../../../ui/auth/useAuth';

vi.mock('@forum/shared', () => ({
  deleteAvatar: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

vi.mock('../../../ui/auth/useAuth', () => ({
  useAuth: vi.fn(),
}));

const setUser = vi.fn();

const avatarResponse = {
  user: {
    id: 1,
    email: 'alice@example.com',
    username: 'alice',
    role: 'member' as const,
    avatar_url: null,
  },
};

describe('useDeleteAvatar', () => {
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

  it('deletes avatar and updates authenticated user state', async () => {
    const queryClient = createTestQueryClient();

    vi.mocked(deleteAvatar).mockResolvedValue(avatarResponse);

    const { result } = renderHook(() => useDeleteAvatar(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync();
    });

    expect(deleteAvatar).toHaveBeenCalledWith({});
    expect(setUser).toHaveBeenCalledWith(avatarResponse.user);
    expect(queryClient.getQueryData(['me'])).toEqual(avatarResponse);
  });
});
