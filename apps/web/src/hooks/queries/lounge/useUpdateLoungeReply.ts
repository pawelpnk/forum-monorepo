import {
  type ApiError,
  type LoungeReplyResponse,
  updateLoungeReply,
} from '@forum/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';

type Variables = {
  loungePostId: number;
  replyId: number;
  body: string;
};

export function useUpdateLoungeReply() {
  const queryClient = useQueryClient();

  return useMutation<LoungeReplyResponse, ApiError, Variables>({
    mutationFn: ({ loungePostId, replyId, body }) =>
      updateLoungeReply(api, loungePostId, replyId, body),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['loungePosts'],
      });
    },
  });
}
