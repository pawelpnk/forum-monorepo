import React from 'react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { usePosts } from './usePosts';

vi.mock('@forum/shared', () => ({
  getTopicPosts: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

import { getTopicPosts } from '@forum/shared';

type PostsResponse = Awaited<ReturnType<typeof getTopicPosts>>;

describe('usePosts', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('fetches and returns posts for topic id', async () => {
    const mockData: PostsResponse = {
      topic: {
        id: 7,
        title: 'Welcome',
        category_id: 3,
        can_delete: false,
      },
      posts: [
        {
          id: 1,
          topic_id: 7,
          user_id: 1,
          author: {
            id: 1,
            username: 'alice',
            role: 'member',
          },
          body: 'First post',
          can_edit: false,
          can_delete: false,
          reaction_score: 2,
          my_reaction: 'like',
          can_react: true,
          mentioned_users: [],
        },
        {
          id: 2,
          topic_id: 7,
          user_id: 2,
          author: {
            id: 2,
            username: 'bob',
            role: 'admin',
          },
          body: 'Second post',
          can_edit: false,
          can_delete: false,
          reaction_score: -1,
          my_reaction: null,
          can_react: false,
          mentioned_users: [],
        },
      ],
    };

    vi.mocked(getTopicPosts).mockResolvedValue(mockData);

    const queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
        },
      },
    });

    const wrapper = ({ children }: React.PropsWithChildren) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );

    const { result } = renderHook(() => usePosts(7), { wrapper });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(getTopicPosts).toHaveBeenCalledTimes(1);
    expect(getTopicPosts).toHaveBeenCalledWith({}, 7);
    expect(result.current.data).toEqual(mockData);
  });

  it('does not fetch posts when topic id is null', () => {
    const queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
        },
      },
    });

    const wrapper = ({ children }: React.PropsWithChildren) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );

    const { result } = renderHook(() => usePosts(null), { wrapper });

    expect(result.current.fetchStatus).toBe('idle');
    expect(getTopicPosts).not.toHaveBeenCalled();
  });
});
