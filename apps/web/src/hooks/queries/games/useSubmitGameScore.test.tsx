import { renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { submitGameScore } from '@forum/shared';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import {
  gameLeaderboardItem,
  gamePersonalBest,
  gameScore,
} from './gameHookTestFixtures';
import { useSubmitGameScore } from './useSubmitGameScore';

vi.mock('@forum/shared', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@forum/shared')>()),
  submitGameScore: vi.fn(),
}));

describe('useSubmitGameScore', () => {
  it('submits score and invalidates leaderboard', async () => {
    vi.mocked(submitGameScore).mockResolvedValue({
      score: gameScore,
      leaderboard: [gameLeaderboardItem],
      personal_best: gamePersonalBest,
    });
    const queryClient = createTestQueryClient();
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');

    const { result } = renderHook(() => useSubmitGameScore(), {
      wrapper: createTestWrapper(queryClient),
    });

    result.current.mutate({
      gameKey: 'snake',
      payload: { score: { score: 1200 } },
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(submitGameScore).toHaveBeenCalledWith(expect.anything(), 'snake', {
      score: { score: 1200 },
    });
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: ['games', 'snake', 'leaderboard'],
    });
  });
});
