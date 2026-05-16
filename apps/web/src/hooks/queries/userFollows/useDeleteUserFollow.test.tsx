import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useDeleteUserFollow } from './useDeleteUserFollow';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';

vi.mock('@forum/shared', () => {
  return {
    deleteUserFollow: vi.fn(),
  };
});

vi.mock('../../../app/api', () => ({
  api: {},
}));

import { deleteUserFollow } from '@forum/shared';

describe('useDeleteUserFollow', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('calls deleteUserFollow and invalidates user follow queries', async () => {
    const queryClient = createTestQueryClient();
    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries');

    vi.mocked(deleteUserFollow).mockResolvedValue(undefined);

    const { result } = renderHook(() => useDeleteUserFollow(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({ followedId: 7 });
    });

    expect(deleteUserFollow).toHaveBeenCalledWith({}, 7);
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['userFollows'],
    });
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['userProfile'],
    });
  });
});
