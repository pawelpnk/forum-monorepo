import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useMarkSubscriptionSeen } from './useMarkSubscriptionSeen';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';

vi.mock('@forum/shared', () => {
  return {
    markSubscriptionSeen: vi.fn(),
  };
});

vi.mock('../../../app/api', () => ({
  api: {},
}));

import { markSubscriptionSeen } from '@forum/shared';

describe('useMarkSubscriptionSeen', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('calls markSubscriptionSeen and invalidates subscriptions', async () => {
    const queryClient = createTestQueryClient();
    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries');

    vi.mocked(markSubscriptionSeen).mockResolvedValue(undefined);

    const { result } = renderHook(() => useMarkSubscriptionSeen(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({
        subscribableType: 'Topic',
        subscribableId: 7,
        lastSeenRecordId: 9,
      });
    });

    expect(markSubscriptionSeen).toHaveBeenCalledWith({}, 'Topic', 7, 9);
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['subscriptions'],
    });
  });
});
