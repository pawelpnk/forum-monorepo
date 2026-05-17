import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { loungePost } from './loungeHookTestFixtures';
import { useToggleLoungePostReaction } from './useToggleLoungePostReaction';

vi.mock('@forum/shared', () => ({
  toggleLoungePostReaction: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

import { toggleLoungePostReaction } from '@forum/shared';

describe('useToggleLoungePostReaction', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('calls toggleLoungePostReaction and invalidates lounge posts', async () => {
    const queryClient = createTestQueryClient();
    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries');

    vi.mocked(toggleLoungePostReaction).mockResolvedValue({
      lounge_post: loungePost,
    });

    const { result } = renderHook(() => useToggleLoungePostReaction(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({
        loungePostId: 7,
        kind: 'like',
      });
    });

    expect(toggleLoungePostReaction).toHaveBeenCalledWith({}, 7, 'like');
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['loungePosts'],
    });
  });
});
