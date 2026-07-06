import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useDeleteBookmark } from './useDeleteBookmark';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';

vi.mock('@forum/shared', () => {
  return {
    deleteBookmark: vi.fn(),
  };
});

vi.mock('../../../app/api', () => ({
  api: {},
}));

import { deleteBookmark } from '@forum/shared';

describe('useDeleteBookmark', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('calls deleteBookmark and invalidates bookmarkable queries', async () => {
    const queryClient = createTestQueryClient();
    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries');

    vi.mocked(deleteBookmark).mockResolvedValue(undefined);

    const { result } = renderHook(() => useDeleteBookmark(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({
        bookmarkableType: 'LoungeReply',
        bookmarkableId: 12,
      });
    });

    expect(deleteBookmark).toHaveBeenCalledWith({}, 'LoungeReply', 12);
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['bookmarks'],
    });
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['topics'],
    });
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['posts'],
    });
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['loungePosts'],
    });
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['loungeReplies'],
    });
  });

  it('invalidates lounge post detail query when deleting a lounge post bookmark', async () => {
    const queryClient = createTestQueryClient();
    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries');

    vi.mocked(deleteBookmark).mockResolvedValue(undefined);

    const { result } = renderHook(() => useDeleteBookmark(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({
        bookmarkableType: 'LoungePost',
        bookmarkableId: 42,
      });
    });

    expect(deleteBookmark).toHaveBeenCalledWith({}, 'LoungePost', 42);
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['loungePost', 42],
    });
  });
});
