import {
  createPost,
  type ApiError,
  type CreatePostResponse,
} from '@forum/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';

export function useCreatePost(topicId: number) {
  const queryClient = useQueryClient();

  return useMutation<CreatePostResponse, ApiError, string>({
    mutationFn: (body: string) => createPost(api, topicId, body),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['posts', topicId],
      });
    },
  });
}
