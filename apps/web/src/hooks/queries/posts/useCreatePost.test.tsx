import React from 'react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, act } from '@testing-library/react';
import { useCreatePost } from './useCreatePost';

vi.mock('@forum/shared', () => ({
  createPost: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

import { createPost } from '@forum/shared';

describe('useCreatePost', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('calls createPost with api, topicId and body', async () => {
    vi.mocked(createPost).mockResolvedValue({
      post: {
        id: 1,
        topic_id: 7,
        user_id: 1,
        author: {
          id: 1,
          username: 'alice',
          role: 'member',
        },
        body: 'Hello',
        can_edit: true,
        can_delete: false,
        reaction_score: 0,
        my_reaction: null,
        can_react: false,
        mentioned_users: [],
      },
    });

    const queryClient = new QueryClient({
      defaultOptions: {
        mutations: {
          retry: false,
        },
      },
    });

    const wrapper = ({ children }: React.PropsWithChildren) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );

    const { result } = renderHook(() => useCreatePost(7), { wrapper });

    await act(async () => {
      await result.current.mutateAsync('Hello');
    });

    expect(createPost).toHaveBeenCalledTimes(1);
    expect(createPost).toHaveBeenCalledWith({}, 7, 'Hello');
  });
});
