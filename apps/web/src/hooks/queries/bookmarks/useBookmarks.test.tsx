import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiError, BookmarksResponse } from '@forum/shared';
import { useBookmarks } from './useBookmarks';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';

vi.mock('@forum/shared', () => {
  return {
    getBookmarks: vi.fn(),
  };
});

vi.mock('../../../app/api', () => ({
  api: {},
}));

import { getBookmarks } from '@forum/shared';

const bookmarksResponse: BookmarksResponse = {
  topics: [
    {
      type: 'Topic',
      id: 7,
      title: 'Saved topic',
      excerpt: null,
      url: '/topics/7/posts',
      bookmarked_at: '2026-05-14T10:00:00Z',
    },
  ],
  posts: [],
  lounge_posts: [],
  lounge_replies: [],
};

describe('useBookmarks', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('calls getBookmarks and returns data with bookmarks query key', async () => {
    const queryClient = createTestQueryClient();

    vi.mocked(getBookmarks).mockResolvedValue(bookmarksResponse);

    const { result } = renderHook(() => useBookmarks(), {
      wrapper: createTestWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(getBookmarks).toHaveBeenCalledWith({});
    expect(result.current.data).toEqual(bookmarksResponse);
    expect(
      queryClient.getQueryCache().find({
        queryKey: ['bookmarks'],
        exact: true,
      })?.state.data,
    ).toEqual(bookmarksResponse);
  });

  it('exposes ApiError from getBookmarks', async () => {
    const queryClient = createTestQueryClient();
    const error: ApiError = {
      error: {
        code: 'unauthorized',
        message: 'You need to sign in first',
        details: {},
      },
    };

    vi.mocked(getBookmarks).mockRejectedValue(error);

    const { result } = renderHook(() => useBookmarks(), {
      wrapper: createTestWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error).toEqual(error);
  });
});
