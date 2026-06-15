import {
  type ApiError,
  type LoungePostResponse,
  type ReactionKind,
  toggleLoungePostReaction,
} from '@forum/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';

type Variables = {
  loungePostId: number;
  kind: ReactionKind;
};

export function useToggleLoungePostReaction() {
  const queryClient = useQueryClient();

  return useMutation<LoungePostResponse, ApiError, Variables>({
    mutationFn: ({ loungePostId, kind }) =>
      toggleLoungePostReaction(api, loungePostId, kind),

    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['loungePosts'],
      });
      queryClient.invalidateQueries({
        queryKey: ['loungePost', variables.loungePostId],
      });
    },
  });
}
