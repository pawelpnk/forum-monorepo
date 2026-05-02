import {
  type ApiError,
  type CreatePostResponse,
  updatePost,
} from '@forum/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';

export function useUpdatePost(topicId: number) {
  const queryClient = useQueryClient();

  return useMutation<
    CreatePostResponse,
    ApiError,
    { postId: number; body: string }
  >({
    mutationFn: ({ postId, body }) => updatePost(api, topicId, postId, body),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['posts', topicId],
      });
    },
  });
}
