import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { SubscriptionResponse } from '@forum/shared';
import { useCreateSubscription } from './useCreateSubscription';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';

vi.mock('@forum/shared', () => {
  return {
    createSubscription: vi.fn(),
  };
});

vi.mock('../../../app/api', () => ({
  api: {},
}));

import { createSubscription } from '@forum/shared';

const subscriptionResponse: SubscriptionResponse = {
  subscription: {
    type: 'Topic',
    id: 7,
    title: 'Followed topic',
    excerpt: null,
    url: '/topics/7/posts',
    subscribed_at: '2026-05-14T10:00:00Z',
    unread_count: 3,
    last_target_url: '/topics/7/posts#post-9',
  },
};

describe('useCreateSubscription', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('calls createSubscription and invalidates subscription queries', async () => {
    const queryClient = createTestQueryClient();
    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries');

    vi.mocked(createSubscription).mockResolvedValue(subscriptionResponse);

    const { result } = renderHook(() => useCreateSubscription(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({
        subscribableType: 'Topic',
        subscribableId: 7,
      });
    });

    expect(createSubscription).toHaveBeenCalledWith({}, 'Topic', 7);
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['subscriptions'],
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
  });
});
