import { renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { getGameLeaderboard } from '@forum/shared';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { gameLeaderboardResponse } from './gameHookTestFixtures';
import { useGameLeaderboard } from './useGameLeaderboard';

vi.mock('@forum/shared', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@forum/shared')>()),
  getGameLeaderboard: vi.fn(),
}));

describe('useGameLeaderboard', () => {
  it('calls endpoint with game key and limit', async () => {
    vi.mocked(getGameLeaderboard).mockResolvedValue(gameLeaderboardResponse);
    const queryClient = createTestQueryClient();

    const { result } = renderHook(() => useGameLeaderboard('snake', 5), {
      wrapper: createTestWrapper(queryClient),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(getGameLeaderboard).toHaveBeenCalledWith(
      expect.anything(),
      'snake',
      { limit: 5 },
    );
  });
});
