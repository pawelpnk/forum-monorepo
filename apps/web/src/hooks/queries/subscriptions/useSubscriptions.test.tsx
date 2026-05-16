import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiError, SubscriptionsResponse } from '@forum/shared';
import { useSubscriptions } from './useSubscriptions';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';

vi.mock('@forum/shared', () => {
  return {
    getSubscriptions: vi.fn(),
  };
});

vi.mock('../../../app/api', () => ({
  api: {},
}));

import { getSubscriptions } from '@forum/shared';

const subscriptionsResponse: SubscriptionsResponse = {
  topics: [
    {
      type: 'Topic',
      id: 7,
      title: 'Followed topic',
      excerpt: null,
      url: '/topics/7/posts',
      subscribed_at: '2026-05-14T10:00:00Z',
      unread_count: 3,
      last_target_url: '/topics/7/posts#post-9',
    },
  ],
  lounge_posts: [],
};

describe('useSubscriptions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('calls getSubscriptions and returns data with subscriptions query key', async () => {
    const queryClient = createTestQueryClient();

    vi.mocked(getSubscriptions).mockResolvedValue(subscriptionsResponse);

    const { result } = renderHook(() => useSubscriptions(), {
      wrapper: createTestWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(getSubscriptions).toHaveBeenCalledWith({});
    expect(result.current.data).toEqual(subscriptionsResponse);
    expect(
      queryClient.getQueryCache().find({
        queryKey: ['subscriptions'],
        exact: true,
      })?.state.data,
    ).toEqual(subscriptionsResponse);
  });

  it('exposes ApiError from getSubscriptions', async () => {
    const queryClient = createTestQueryClient();
    const error: ApiError = {
      error: {
        code: 'unauthorized',
        message: 'You need to sign in first',
        details: {},
      },
    };

    vi.mocked(getSubscriptions).mockRejectedValue(error);

    const { result } = renderHook(() => useSubscriptions(), {
      wrapper: createTestWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error).toEqual(error);
  });
});
