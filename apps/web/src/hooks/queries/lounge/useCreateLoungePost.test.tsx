import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { loungePost } from './loungeHookTestFixtures';
import { useCreateLoungePost } from './useCreateLoungePost';

vi.mock('@forum/shared', () => ({
  createLoungePost: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

import { createLoungePost } from '@forum/shared';

describe('useCreateLoungePost', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('calls createLoungePost and invalidates lounge posts', async () => {
    const queryClient = createTestQueryClient();
    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries');

    vi.mocked(createLoungePost).mockResolvedValue({
      lounge_post: loungePost,
    });

    const { result } = renderHook(() => useCreateLoungePost(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync('Lounge post body');
    });

    expect(createLoungePost).toHaveBeenCalledWith({}, 'Lounge post body');
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['loungePosts'],
    });
  });
});
