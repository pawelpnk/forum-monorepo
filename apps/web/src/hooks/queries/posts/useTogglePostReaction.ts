import {
  type ApiError,
  type ReactionKind,
  togglePostReaction,
  type TogglePostReactionResponse,
} from '@forum/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';

export function useTogglePostReaction(topicId: number) {
  const queryClient = useQueryClient();

  return useMutation<
    TogglePostReactionResponse,
    ApiError,
    { postId: number; kind: ReactionKind }
  >({
    mutationFn: ({ postId, kind }) =>
      togglePostReaction(api, topicId, postId, kind),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['posts', topicId],
      });
    },
  });
}
