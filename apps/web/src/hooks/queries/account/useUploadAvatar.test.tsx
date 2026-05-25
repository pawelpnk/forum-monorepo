import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { uploadAvatar } from '@forum/shared';
import { useUploadAvatar } from './useUploadAvatar';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { useAuth } from '../../../ui/auth/useAuth';

vi.mock('@forum/shared', () => ({
  uploadAvatar: vi.fn(),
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
    avatar_url: '/api/avatar.jpg',
  },
};

describe('useUploadAvatar', () => {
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

  it('uploads avatar and updates authenticated user state', async () => {
    const queryClient = createTestQueryClient();
    const file = new File(['avatar'], 'avatar.jpg', { type: 'image/jpeg' });
    const crop = {
      crop_x: 0,
      crop_y: 0,
      crop_width: 100,
      crop_height: 100,
    };

    vi.mocked(uploadAvatar).mockResolvedValue(avatarResponse);

    const { result } = renderHook(() => useUploadAvatar(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({ file, crop });
    });

    expect(uploadAvatar).toHaveBeenCalledWith({}, file, crop);
    expect(setUser).toHaveBeenCalledWith(avatarResponse.user);
    expect(queryClient.getQueryData(['me'])).toEqual(avatarResponse);
  });
});
