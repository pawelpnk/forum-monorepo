import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { UserFollowResponse } from '@forum/shared';
import { useCreateUserFollow } from './useCreateUserFollow';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';

vi.mock('@forum/shared', () => {
  return {
    createUserFollow: vi.fn(),
  };
});

vi.mock('../../../app/api', () => ({
  api: {},
}));

import { createUserFollow } from '@forum/shared';

const userFollowResponse: UserFollowResponse = {
  user: {
    id: 7,
    username: 'alice',
    role: 'member',
    url: '/users/alice',
    followed_at: '2026-05-14T10:00:00Z',
  },
};

describe('useCreateUserFollow', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('calls createUserFollow and invalidates user follow queries', async () => {
    const queryClient = createTestQueryClient();
    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries');

    vi.mocked(createUserFollow).mockResolvedValue(userFollowResponse);

    const { result } = renderHook(() => useCreateUserFollow(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({ followedId: 7 });
    });

    expect(createUserFollow).toHaveBeenCalledWith({}, 7);
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['userFollows'],
    });
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['userProfile'],
    });
  });
});
