import {
  getGameLeaderboard,
  type ApiError,
  type GameKey,
  type GameLeaderboardResponse,
} from '@forum/shared';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../../app/api';

export function useGameLeaderboard(gameKey: GameKey, limit = 10) {
  return useQuery<GameLeaderboardResponse, ApiError>({
    queryKey: ['games', gameKey, 'leaderboard', limit],
    queryFn: () => getGameLeaderboard(api, gameKey, { limit }),
  });
}
