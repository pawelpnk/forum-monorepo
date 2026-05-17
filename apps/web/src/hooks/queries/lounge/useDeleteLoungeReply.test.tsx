import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { useDeleteLoungeReply } from './useDeleteLoungeReply';

vi.mock('@forum/shared', () => ({
  deleteLoungeReply: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

import { deleteLoungeReply } from '@forum/shared';

describe('useDeleteLoungeReply', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('calls deleteLoungeReply and invalidates lounge queries', async () => {
    const queryClient = createTestQueryClient();
    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries');

    vi.mocked(deleteLoungeReply).mockResolvedValue(undefined);

    const { result } = renderHook(() => useDeleteLoungeReply(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({ loungePostId: 7, replyId: 5 });
    });

    expect(deleteLoungeReply).toHaveBeenCalledWith({}, 7, 5);
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['loungeReplies', 7],
    });
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['loungePosts'],
    });
  });
});
