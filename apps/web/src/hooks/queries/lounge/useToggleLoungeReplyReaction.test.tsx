import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { loungeReply } from './loungeHookTestFixtures';
import { useToggleLoungeReplyReaction } from './useToggleLoungeReplyReaction';

vi.mock('@forum/shared', () => ({
  toggleLoungeReplyReaction: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

import { toggleLoungeReplyReaction } from '@forum/shared';

describe('useToggleLoungeReplyReaction', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('calls toggleLoungeReplyReaction and invalidates lounge queries', async () => {
    const queryClient = createTestQueryClient();
    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries');

    vi.mocked(toggleLoungeReplyReaction).mockResolvedValue({
      lounge_reply: loungeReply,
    });

    const { result } = renderHook(() => useToggleLoungeReplyReaction(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({
        loungePostId: 7,
        replyId: 5,
        kind: 'like',
      });
    });

    expect(toggleLoungeReplyReaction).toHaveBeenCalledWith({}, 7, 5, 'like');
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['loungeReplies', 7],
    });
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['loungePosts'],
    });
  });
});
