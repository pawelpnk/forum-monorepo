import { deletePost, type ApiError } from '@forum/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';

export function useDeletePost(topicId: number) {
  const queryClient = useQueryClient();

  return useMutation<void, ApiError, number>({
    mutationFn: (postId) => deletePost(api, topicId, postId),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['posts', topicId],
      });
    },
  });
}
