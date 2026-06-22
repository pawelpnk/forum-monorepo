import { renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { submitGameScore, type ApiError } from '@forum/shared';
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

  it('settles when score submit rejects', async () => {
    const error = {
      error: {
        code: 'request_timeout',
        message: 'Request timed out after 30 seconds',
        details: { timeout_ms: 30_000 },
      },
    } satisfies ApiError;

    vi.mocked(submitGameScore).mockRejectedValue(error);
    const queryClient = createTestQueryClient();

    const { result } = renderHook(() => useSubmitGameScore(), {
      wrapper: createTestWrapper(queryClient),
    });

    result.current.mutate({
      gameKey: 'tetris',
      payload: { score: { score: 1200 } },
    });

    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(result.current.isPending).toBe(false);
    expect(result.current.error).toEqual(error);
  });
});
