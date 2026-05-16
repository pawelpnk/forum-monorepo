import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { loungeReply } from './loungeHookTestFixtures';
import { useUpdateLoungeReply } from './useUpdateLoungeReply';

vi.mock('@forum/shared', () => ({
  updateLoungeReply: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

import { updateLoungeReply } from '@forum/shared';

describe('useUpdateLoungeReply', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('calls updateLoungeReply and invalidates lounge queries', async () => {
    const queryClient = createTestQueryClient();
    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries');

    vi.mocked(updateLoungeReply).mockResolvedValue({
      lounge_reply: loungeReply,
    });

    const { result } = renderHook(() => useUpdateLoungeReply(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({
        loungePostId: 7,
        replyId: 5,
        body: 'Updated reply',
      });
    });

    expect(updateLoungeReply).toHaveBeenCalledWith({}, 7, 5, 'Updated reply');
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['loungeReplies', 7],
    });
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['loungePosts'],
    });
  });
});
