import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useDeleteSubscription } from './useDeleteSubscription';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';

vi.mock('@forum/shared', () => {
  return {
    deleteSubscription: vi.fn(),
  };
});

vi.mock('../../../app/api', () => ({
  api: {},
}));

import { deleteSubscription } from '@forum/shared';

describe('useDeleteSubscription', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('calls deleteSubscription and invalidates subscription queries', async () => {
    const queryClient = createTestQueryClient();
    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries');

    vi.mocked(deleteSubscription).mockResolvedValue(undefined);

    const { result } = renderHook(() => useDeleteSubscription(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({
        subscribableType: 'LoungePost',
        subscribableId: 12,
      });
    });

    expect(deleteSubscription).toHaveBeenCalledWith({}, 'LoungePost', 12);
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
