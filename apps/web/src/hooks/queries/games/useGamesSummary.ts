import {
  getGamesSummary,
  type ApiError,
  type GamesSummaryResponse,
} from '@forum/shared';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../../app/api';

export function useGamesSummary() {
  return useQuery<GamesSummaryResponse, ApiError>({
    queryKey: ['games', 'summary'],
    queryFn: () => getGamesSummary(api),
  });
}
