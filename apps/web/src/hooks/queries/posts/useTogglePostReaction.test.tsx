import React from 'react';
import { act, renderHook } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useTogglePostReaction } from './useTogglePostReaction';

vi.mock('@forum/shared', () => ({
  togglePostReaction: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

import { togglePostReaction } from '@forum/shared';

describe('useTogglePostReaction', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("calls togglePostReaction and invalidates ['posts', topicId] on success", async () => {
    vi.mocked(togglePostReaction).mockResolvedValue({
      post: {
        id: 3,
        topic_id: 7,
        user_id: 1,
        author: {
          id: 1,
          username: 'alice',
          role: 'member',
        },
        body: 'Updated body',
        can_edit: false,
        can_delete: false,
        reaction_score: 1,
        my_reaction: 'like',
        can_react: true,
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
    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries');

    const wrapper = ({ children }: React.PropsWithChildren) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );

    const { result } = renderHook(() => useTogglePostReaction(7), { wrapper });

    await act(async () => {
      await result.current.mutateAsync({ postId: 3, kind: 'like' });
    });

    expect(togglePostReaction).toHaveBeenCalledWith({}, 7, 3, 'like');
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['posts', 7],
    });
  });
});
