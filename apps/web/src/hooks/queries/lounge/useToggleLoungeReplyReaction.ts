import {
  type ApiError,
  type LoungeReplyResponse,
  type ReactionKind,
  toggleLoungeReplyReaction,
} from '@forum/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';

type Variables = {
  loungePostId: number;
  replyId: number;
  kind: ReactionKind;
};

export function useToggleLoungeReplyReaction() {
  const queryClient = useQueryClient();

  return useMutation<LoungeReplyResponse, ApiError, Variables>({
    mutationFn: ({ loungePostId, replyId, kind }) =>
      toggleLoungeReplyReaction(api, loungePostId, replyId, kind),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['loungePosts'],
      });
    },
  });
}
