import {
  debugError,
  debugInfo,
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
    mutationFn: ({ gameKey, payload }) => {
      debugInfo('score-mutation', 'mutation start', { gameKey, payload });
      debugInfo('score-mutation', 'before calling score API', {
        gameKey,
        payload,
      });

      return submitGameScore(api, gameKey, payload);
    },
    onSuccess: (data, variables) => {
      debugInfo('score-mutation', 'mutation success', {
        gameKey: variables.gameKey,
        response: data,
      });
      queryClient.invalidateQueries({
        queryKey: ['games', variables.gameKey, 'leaderboard'],
      });
      queryClient.invalidateQueries({ queryKey: ['games', 'summary'] });
    },
    onError: (error, variables) => {
      debugError('score-mutation', 'mutation failure', {
        gameKey: variables.gameKey,
        error,
      });
    },
    onSettled: (data, error, variables) => {
      debugInfo('score-mutation', 'mutation settled/finally', {
        gameKey: variables?.gameKey,
        hasResponse: Boolean(data),
        error,
      });
    },
  });
}
