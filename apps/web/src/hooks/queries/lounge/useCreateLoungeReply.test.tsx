import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { loungeReply } from './loungeHookTestFixtures';
import { useCreateLoungeReply } from './useCreateLoungeReply';

vi.mock('@forum/shared', () => ({
  createLoungeReply: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

import { createLoungeReply } from '@forum/shared';

describe('useCreateLoungeReply', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('calls createLoungeReply and invalidates lounge queries', async () => {
    const queryClient = createTestQueryClient();
    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries');

    vi.mocked(createLoungeReply).mockResolvedValue({
      lounge_reply: loungeReply,
    });

    const { result } = renderHook(() => useCreateLoungeReply(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({ loungePostId: 7, body: 'Reply body' });
    });

    expect(createLoungeReply).toHaveBeenCalledWith({}, 7, 'Reply body');
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['loungeReplies', 7],
    });
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['loungePosts'],
    });
  });
});
