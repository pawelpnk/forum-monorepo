import {
  submitGameScore,
  type ApiError,
  type GameKey,
  type SubmitGameScoreRequest,
  type SubmitGameScoreResponse,
} from '@forum/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';

type Variables = {
  gameKey: GameKey;
  payload: SubmitGameScoreRequest;
};

export function useSubmitGameScore() {
  const queryClient = useQueryClient();

  return useMutation<SubmitGameScoreResponse, ApiError, Variables>({
    mutationFn: ({ gameKey, payload }) =>
      submitGameScore(api, gameKey, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['games', variables.gameKey, 'leaderboard'],
      });
      queryClient.invalidateQueries({ queryKey: ['games', 'summary'] });
    },
  });
}
