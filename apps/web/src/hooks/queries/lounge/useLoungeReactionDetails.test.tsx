import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ReactionDetails } from '@forum/shared';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { useLoungeReactionDetails } from './useLoungeReactionDetails';

vi.mock('@forum/shared', () => ({
  getLoungePostReactionDetails: vi.fn(),
  getLoungeReplyReactionDetails: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

import {
  getLoungePostReactionDetails,
  getLoungeReplyReactionDetails,
} from '@forum/shared';

const reactionDetails: ReactionDetails = {
  likes: [{ id: 1, username: 'alice' }],
  dislikes: [{ id: 2, username: 'bob' }],
};

describe('useLoungeReactionDetails', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getLoungePostReactionDetails).mockResolvedValue(reactionDetails);
    vi.mocked(getLoungeReplyReactionDetails).mockResolvedValue(reactionDetails);
  });

  it('loads lounge post reaction details with the existing post query key', async () => {
    const queryClient = createTestQueryClient();

    const { result } = renderHook(
      () =>
        useLoungeReactionDetails(
          { type: 'lounge_post', loungePostId: 7 },
          true,
        ),
      {
        wrapper: createTestWrapper(queryClient),
      },
    );

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(getLoungePostReactionDetails).toHaveBeenCalledWith({}, 7);
    expect(getLoungeReplyReactionDetails).not.toHaveBeenCalled();
    expect(result.current.data).toEqual(reactionDetails);
    expect(
      queryClient.getQueryState(['loungePostReactionDetails', 7]),
    ).toBeDefined();
  });

  it('loads lounge reply reaction details with the existing reply query key', async () => {
    const queryClient = createTestQueryClient();

    const { result } = renderHook(
      () =>
        useLoungeReactionDetails(
          { type: 'lounge_reply', loungePostId: 7, replyId: 5 },
          true,
        ),
      {
        wrapper: createTestWrapper(queryClient),
      },
    );

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(getLoungeReplyReactionDetails).toHaveBeenCalledWith({}, 7, 5);
    expect(getLoungePostReactionDetails).not.toHaveBeenCalled();
    expect(result.current.data).toEqual(reactionDetails);
    expect(
      queryClient.getQueryState(['loungeReplyReactionDetails', 7, 5]),
    ).toBeDefined();
  });

  it('does not call either endpoint when disabled', () => {
    const queryClient = createTestQueryClient();

    const { result } = renderHook(
      () =>
        useLoungeReactionDetails(
          { type: 'lounge_reply', loungePostId: 7, replyId: 5 },
          false,
        ),
      {
        wrapper: createTestWrapper(queryClient),
      },
    );

    expect(result.current.fetchStatus).toBe('idle');
    expect(getLoungePostReactionDetails).not.toHaveBeenCalled();
    expect(getLoungeReplyReactionDetails).not.toHaveBeenCalled();
  });
});
