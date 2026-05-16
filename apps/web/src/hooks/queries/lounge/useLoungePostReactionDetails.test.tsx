import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ReactionDetails } from '@forum/shared';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { useLoungePostReactionDetails } from './useLoungePostReactionDetails';

vi.mock('@forum/shared', () => ({
  getLoungePostReactionDetails: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

import { getLoungePostReactionDetails } from '@forum/shared';

const reactionDetails: ReactionDetails = {
  likes: [{ id: 1, username: 'alice' }],
  dislikes: [{ id: 2, username: 'bob' }],
};

describe('useLoungePostReactionDetails', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('enabled true calls shared endpoint and returns data', async () => {
    const queryClient = createTestQueryClient();

    vi.mocked(getLoungePostReactionDetails).mockResolvedValue(reactionDetails);

    const { result } = renderHook(() => useLoungePostReactionDetails(7, true), {
      wrapper: createTestWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(getLoungePostReactionDetails).toHaveBeenCalledWith({}, 7);
    expect(result.current.data).toEqual(reactionDetails);
  });

  it("uses queryKey ['loungePostReactionDetails', loungePostId]", async () => {
    const queryClient = createTestQueryClient();

    vi.mocked(getLoungePostReactionDetails).mockResolvedValue(reactionDetails);

    renderHook(() => useLoungePostReactionDetails(7, true), {
      wrapper: createTestWrapper(queryClient),
    });

    await waitFor(() => {
      expect(
        queryClient.getQueryState(['loungePostReactionDetails', 7]),
      ).toBeDefined();
    });
  });

  it('enabled false does not call shared endpoint', () => {
    const queryClient = createTestQueryClient();

    const { result } = renderHook(
      () => useLoungePostReactionDetails(7, false),
      {
        wrapper: createTestWrapper(queryClient),
      },
    );

    expect(result.current.fetchStatus).toBe('idle');
    expect(getLoungePostReactionDetails).not.toHaveBeenCalled();
  });
});
