import { type ApiError, type PollVoteResponse, votePoll } from '@forum/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';

type Variables = {
  pollId: number;
  pollOptionId: number;
  topicId?: number;
};

export function useVotePoll() {
  const queryClient = useQueryClient();

  return useMutation<PollVoteResponse, ApiError, Variables>({
    mutationFn: ({ pollId, pollOptionId }) =>
      votePoll(api, pollId, pollOptionId),

    onSuccess: (_data, variables) => {
      if (variables.topicId) {
        queryClient.invalidateQueries({
          queryKey: ['posts', variables.topicId],
        });
      }

      queryClient.invalidateQueries({ queryKey: ['loungePosts'] });
    },
  });
}
