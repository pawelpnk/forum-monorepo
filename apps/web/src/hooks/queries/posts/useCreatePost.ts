import { createPost } from '@forum/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';

export function useCreatePost(topicId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: string) => createPost(api, topicId, body),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['posts', topicId],
      });
    },
  });
}
