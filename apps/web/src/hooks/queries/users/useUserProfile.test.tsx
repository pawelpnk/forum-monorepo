import React from 'react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { useUserProfile } from './useUserProfile';

vi.mock('@forum/shared', () => ({
  getUserProfile: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

import { getUserProfile } from '@forum/shared';

type UserProfileResponse = Awaited<ReturnType<typeof getUserProfile>>;

describe('useUserProfile', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('fetches and returns public user profile', async () => {
    const mockData: UserProfileResponse = {
      user: {
        id: 1,
        username: 'alice',
        role: 'member',
        online: false,
        last_seen_at: null,
        reaction_score: 5,
        my_reaction: null,
        can_react: false,
        followed_by_current_user: false,
        can_follow: false,
        followers_count: 0,
        following_count: 0,
      },
      stats: {
        topics_count: 3,
        posts_count: 12,
        posts_reaction_score: 14,
      },
      recent_topics: [],
      recent_posts: [],
    };

    vi.mocked(getUserProfile).mockResolvedValue(mockData);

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

    const { result } = renderHook(() => useUserProfile('alice'), { wrapper });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(getUserProfile).toHaveBeenCalledWith({}, 'alice');
    expect(result.current.data).toEqual(mockData);
  });

  it('does not fetch when username is null', () => {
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

    const { result } = renderHook(() => useUserProfile(null), { wrapper });

    expect(result.current.fetchStatus).toBe('idle');
    expect(getUserProfile).not.toHaveBeenCalled();
  });
});
