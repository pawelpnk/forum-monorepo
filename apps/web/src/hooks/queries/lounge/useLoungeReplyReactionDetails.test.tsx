import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ReactionDetails } from '@forum/shared';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { useLoungeReplyReactionDetails } from './useLoungeReplyReactionDetails';

vi.mock('@forum/shared', () => ({
  getLoungeReplyReactionDetails: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

import { getLoungeReplyReactionDetails } from '@forum/shared';

const reactionDetails: ReactionDetails = {
  likes: [{ id: 1, username: 'alice' }],
  dislikes: [{ id: 2, username: 'bob' }],
};

describe('useLoungeReplyReactionDetails', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('enabled true calls shared endpoint and returns data', async () => {
    const queryClient = createTestQueryClient();

    vi.mocked(getLoungeReplyReactionDetails).mockResolvedValue(reactionDetails);

    const { result } = renderHook(
      () => useLoungeReplyReactionDetails(7, 5, true),
      {
        wrapper: createTestWrapper(queryClient),
      },
    );

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(getLoungeReplyReactionDetails).toHaveBeenCalledWith({}, 7, 5);
    expect(result.current.data).toEqual(reactionDetails);
  });

  it("uses queryKey ['loungeReplyReactionDetails', loungePostId, replyId]", async () => {
    const queryClient = createTestQueryClient();

    vi.mocked(getLoungeReplyReactionDetails).mockResolvedValue(reactionDetails);

    renderHook(() => useLoungeReplyReactionDetails(7, 5, true), {
      wrapper: createTestWrapper(queryClient),
    });

    await waitFor(() => {
      expect(
        queryClient.getQueryState(['loungeReplyReactionDetails', 7, 5]),
      ).toBeDefined();
    });
  });

  it('enabled false does not call shared endpoint', () => {
    const queryClient = createTestQueryClient();

    const { result } = renderHook(
      () => useLoungeReplyReactionDetails(7, 5, false),
      {
        wrapper: createTestWrapper(queryClient),
      },
    );

    expect(result.current.fetchStatus).toBe('idle');
    expect(getLoungeReplyReactionDetails).not.toHaveBeenCalled();
  });
});
