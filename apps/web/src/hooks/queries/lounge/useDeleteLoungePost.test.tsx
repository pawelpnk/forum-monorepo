import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { useDeleteLoungePost } from './useDeleteLoungePost';

vi.mock('@forum/shared', () => ({
  deleteLoungePost: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

import { deleteLoungePost } from '@forum/shared';

describe('useDeleteLoungePost', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('calls deleteLoungePost and invalidates lounge posts', async () => {
    const queryClient = createTestQueryClient();
    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries');

    vi.mocked(deleteLoungePost).mockResolvedValue(undefined);

    const { result } = renderHook(() => useDeleteLoungePost(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync(7);
    });

    expect(deleteLoungePost).toHaveBeenCalledWith({}, 7);
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['loungePosts'],
    });
  });
});
