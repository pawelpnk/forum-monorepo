import type { GameKey, GamesSummaryResponse } from '@forum/shared';

export function topScoreFor(
  data: GamesSummaryResponse | undefined,
  gameKey: GameKey,
): number | null {
  const game = data?.games.find((item) => item.game_key === gameKey);

  return game?.leaderboard[0]?.score ?? null;
}
