import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { loungePost } from './loungeHookTestFixtures';
import { useUpdateLoungePost } from './useUpdateLoungePost';

vi.mock('@forum/shared', () => ({
  updateLoungePost: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

import { updateLoungePost } from '@forum/shared';

describe('useUpdateLoungePost', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('calls updateLoungePost and invalidates lounge posts', async () => {
    const queryClient = createTestQueryClient();
    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries');

    vi.mocked(updateLoungePost).mockResolvedValue({
      lounge_post: loungePost,
    });

    const { result } = renderHook(() => useUpdateLoungePost(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({
        loungePostId: 7,
        body: 'Updated lounge post',
      });
    });

    expect(updateLoungePost).toHaveBeenCalledWith({}, 7, 'Updated lounge post');
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['loungePosts'],
    });
  });
});
