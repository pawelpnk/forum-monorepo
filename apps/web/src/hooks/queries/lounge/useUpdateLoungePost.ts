import {
  type ApiError,
  type LoungePostResponse,
  updateLoungePost,
} from '@forum/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';

type Variables = {
  loungePostId: number;
  body: string;
};

export function useUpdateLoungePost() {
  const queryClient = useQueryClient();

  return useMutation<LoungePostResponse, ApiError, Variables>({
    mutationFn: ({ loungePostId, body }) =>
      updateLoungePost(api, loungePostId, body),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['loungePosts'],
      });
    },
  });
}
