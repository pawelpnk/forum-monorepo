import React from 'react';
import { act, renderHook } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useToggleUserReaction } from './useToggleUserReaction';

vi.mock('@forum/shared', () => ({
  toggleUserReaction: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

import { toggleUserReaction } from '@forum/shared';

describe('useToggleUserReaction', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("calls toggleUserReaction and invalidates ['userProfile', username] on success", async () => {
    vi.mocked(toggleUserReaction).mockResolvedValue({
      user: {
        id: 2,
        username: 'alice',
        role: 'member',
        online: false,
        last_seen_at: null,
        reaction_score: 3,
        my_reaction: 'like',
        can_react: true,
        followed_by_current_user: false,
        can_follow: true,
        followers_count: 0,
        following_count: 0,
      },
      stats: {
        topics_count: 1,
        posts_count: 2,
        posts_reaction_score: 4,
      },
      recent_topics: [],
      recent_posts: [],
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

    const { result } = renderHook(() => useToggleUserReaction('alice'), {
      wrapper,
    });

    await act(async () => {
      await result.current.mutateAsync({ kind: 'like' });
    });

    expect(toggleUserReaction).toHaveBeenCalledWith({}, 'alice', 'like');
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['userProfile', 'alice'],
    });
  });
});
