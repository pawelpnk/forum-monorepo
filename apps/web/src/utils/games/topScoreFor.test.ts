import type { GamesSummaryResponse } from '@forum/shared';
import { describe, expect, it } from 'vitest';
import { topScoreFor } from './topScoreFor';

const summary: GamesSummaryResponse = {
  games: [
    {
      game_key: 'snake',
      leaderboard: [
        {
          rank: 1,
          score: 1200,
          duration_ms: 90_000,
          achieved_at: '2026-05-27T12:00:00Z',
          user: {
            id: 1,
            username: 'snake_player',
            role: 'member',
            avatar_url: null,
            online: false,
          },
        },
      ],
      personal_best: null,
    },
    {
      game_key: 'tetris',
      leaderboard: [
        {
          rank: 1,
          score: 2400,
          duration_ms: 120_000,
          achieved_at: '2026-05-27T12:05:00Z',
          user: {
            id: 2,
            username: 'tetris_player',
            role: 'member',
            avatar_url: null,
            online: false,
          },
        },
      ],
      personal_best: null,
    },
  ],
};

describe('topScoreFor', () => {
  it('returns snake top score', () => {
    expect(topScoreFor(summary, 'snake')).toBe(1200);
  });

  it('returns tetris top score', () => {
    expect(topScoreFor(summary, 'tetris')).toBe(2400);
  });

  it('returns null when data is undefined', () => {
    expect(topScoreFor(undefined, 'snake')).toBeNull();
  });

  it('returns null when game is missing', () => {
    expect(topScoreFor({ games: [summary.games[0]] }, 'tetris')).toBeNull();
  });

  it('returns null when leaderboard is empty', () => {
    const data: GamesSummaryResponse = {
      games: [
        {
          game_key: 'snake',
          leaderboard: [],
          personal_best: null,
        },
      ],
    };

    expect(topScoreFor(data, 'snake')).toBeNull();
  });
});
