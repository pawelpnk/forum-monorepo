import type {
  GameLeaderboardItem,
  GameLeaderboardResponse,
  GamePersonalBest,
  GameScore,
  GamesSummaryResponse,
} from '@forum/shared';

export const gameLeaderboardItem: GameLeaderboardItem = {
  rank: 1,
  score: 1200,
  duration_ms: 90_000,
  achieved_at: '2026-05-27T12:00:00.000Z',
  user: {
    id: 1,
    username: 'player',
    role: 'member',
    avatar_url: null,
    online: false,
  },
};

export const gamePersonalBest: GamePersonalBest = {
  score: 1200,
  rank: 1,
  achieved_at: '2026-05-27T12:00:00.000Z',
};

export const gameScore: GameScore = {
  id: 10,
  game_key: 'snake',
  score: 1200,
  duration_ms: 90_000,
  metadata: { length: 8 },
  created_at: '2026-05-27T12:00:00.000Z',
};

export const gameLeaderboardResponse: GameLeaderboardResponse = {
  game_key: 'snake',
  leaderboard: [gameLeaderboardItem],
  personal_best: gamePersonalBest,
};

export const gamesSummaryResponse: GamesSummaryResponse = {
  games: [
    gameLeaderboardResponse,
    {
      ...gameLeaderboardResponse,
      game_key: 'tetris',
    },
    {
      ...gameLeaderboardResponse,
      game_key: 'breakout',
    },
    {
      ...gameLeaderboardResponse,
      game_key: 'dx_ball',
    },
    {
      ...gameLeaderboardResponse,
      game_key: 'dino_runner',
    },
    {
      ...gameLeaderboardResponse,
      game_key: 'twenty_forty_eight',
    },
    {
      ...gameLeaderboardResponse,
      game_key: 'minesweeper_easy',
    },
    {
      ...gameLeaderboardResponse,
      game_key: 'minesweeper_medium',
    },
    {
      ...gameLeaderboardResponse,
      game_key: 'minesweeper_hard',
    },
    {
      ...gameLeaderboardResponse,
      game_key: 'spider_solitaire_easy',
    },
    {
      ...gameLeaderboardResponse,
      game_key: 'spider_solitaire_medium',
    },
    {
      ...gameLeaderboardResponse,
      game_key: 'spider_solitaire_hard',
    },
  ],
};
