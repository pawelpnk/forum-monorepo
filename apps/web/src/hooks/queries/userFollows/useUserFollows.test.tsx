import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiError, UserFollowsResponse } from '@forum/shared';
import { useUserFollows } from './useUserFollows';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';

vi.mock('@forum/shared', () => {
  return {
    getUserFollows: vi.fn(),
  };
});

vi.mock('../../../app/api', () => ({
  api: {},
}));

import { getUserFollows } from '@forum/shared';

const userFollowsResponse: UserFollowsResponse = {
  users: [
    {
      id: 7,
      username: 'alice',
      role: 'member',
      url: '/users/alice',
      followed_at: '2026-05-14T10:00:00Z',
    },
  ],
};

describe('useUserFollows', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('calls getUserFollows and returns data with user follows query key', async () => {
    const queryClient = createTestQueryClient();

    vi.mocked(getUserFollows).mockResolvedValue(userFollowsResponse);

    const { result } = renderHook(() => useUserFollows(), {
      wrapper: createTestWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(getUserFollows).toHaveBeenCalledWith({});
    expect(result.current.data).toEqual(userFollowsResponse);
    expect(
      queryClient.getQueryCache().find({
        queryKey: ['userFollows'],
        exact: true,
      })?.state.data,
    ).toEqual(userFollowsResponse);
  });

  it('exposes ApiError from getUserFollows', async () => {
    const queryClient = createTestQueryClient();
    const error: ApiError = {
      error: {
        code: 'unauthorized',
        message: 'You need to sign in first',
        details: {},
      },
    };

    vi.mocked(getUserFollows).mockRejectedValue(error);

    const { result } = renderHook(() => useUserFollows(), {
      wrapper: createTestWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error).toEqual(error);
  });
});
