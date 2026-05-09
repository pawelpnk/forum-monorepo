import { deleteLoungeReply, type ApiError } from '@forum/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';

type Variables = {
  loungePostId: number;
  replyId: number;
};

export function useDeleteLoungeReply() {
  const queryClient = useQueryClient();

  return useMutation<void, ApiError, Variables>({
    mutationFn: ({ loungePostId, replyId }) =>
      deleteLoungeReply(api, loungePostId, replyId),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['loungePosts'],
      });
    },
  });
}
