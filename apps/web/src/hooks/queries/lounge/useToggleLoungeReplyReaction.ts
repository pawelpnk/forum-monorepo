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

    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['loungeReplies', variables.loungePostId],
      });
      queryClient.invalidateQueries({
        queryKey: ['loungePosts'],
      });
      queryClient.invalidateQueries({
        queryKey: ['loungePost', variables.loungePostId],
      });
    },
  });
}
