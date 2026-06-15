import {
  createLoungeReply,
  type ApiError,
  type LoungeReplyResponse,
} from '@forum/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';

type Variables = {
  loungePostId: number;
  body: string;
  images?: File[];
};

export function useCreateLoungeReply() {
  const queryClient = useQueryClient();

  return useMutation<LoungeReplyResponse, ApiError, Variables>({
    mutationFn: ({ loungePostId, body, images = [] }) => {
      if (images.length > 0) {
        return createLoungeReply(api, loungePostId, body, images);
      }

      return createLoungeReply(api, loungePostId, body);
    },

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
