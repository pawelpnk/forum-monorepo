import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { useVotePoll } from './useVotePoll';

vi.mock('@forum/shared', () => ({
  votePoll: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

import { votePoll } from '@forum/shared';

describe('useVotePoll', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('calls endpoint and invalidates relevant queries', async () => {
    const queryClient = createTestQueryClient();
    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries');

    vi.mocked(votePoll).mockResolvedValue({
      poll: {
        id: 7,
        question: 'Question?',
        created_at: '2026-06-13T12:00:00Z',
        closes_at: null,
        expired: false,
        can_vote: false,
        total_votes: 1,
        user_voted: true,
        user_vote_option_id: 3,
        options: [],
      },
    });

    const { result } = renderHook(() => useVotePoll(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({
        pollId: 7,
        pollOptionId: 3,
        topicId: 4,
      });
    });

    expect(votePoll).toHaveBeenCalledWith({}, 7, 3);
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['posts', 4],
    });
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['loungePosts'],
    });
  });
});
