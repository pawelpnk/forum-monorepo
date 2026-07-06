import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { BookmarkResponse } from '@forum/shared';
import { useCreateBookmark } from './useCreateBookmark';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';

vi.mock('@forum/shared', () => {
  return {
    createBookmark: vi.fn(),
  };
});

vi.mock('../../../app/api', () => ({
  api: {},
}));

import { createBookmark } from '@forum/shared';

const bookmarkResponse: BookmarkResponse = {
  bookmark: {
    type: 'Topic',
    id: 7,
    title: 'Saved topic',
    excerpt: null,
    url: '/topics/7/posts',
    bookmarked_at: '2026-05-14T10:00:00Z',
  },
};

describe('useCreateBookmark', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('calls createBookmark and invalidates bookmarkable queries', async () => {
    const queryClient = createTestQueryClient();
    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries');

    vi.mocked(createBookmark).mockResolvedValue(bookmarkResponse);

    const { result } = renderHook(() => useCreateBookmark(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({
        bookmarkableType: 'Topic',
        bookmarkableId: 7,
      });
    });

    expect(createBookmark).toHaveBeenCalledWith({}, 'Topic', 7);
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

  it('invalidates lounge post detail query when creating a lounge post bookmark', async () => {
    const queryClient = createTestQueryClient();
    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries');

    vi.mocked(createBookmark).mockResolvedValue({
      bookmark: {
        ...bookmarkResponse.bookmark,
        type: 'LoungePost',
        id: 42,
      },
    });

    const { result } = renderHook(() => useCreateBookmark(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({
        bookmarkableType: 'LoungePost',
        bookmarkableId: 42,
      });
    });

    expect(createBookmark).toHaveBeenCalledWith({}, 'LoungePost', 42);
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['loungePost', 42],
    });
  });
});
