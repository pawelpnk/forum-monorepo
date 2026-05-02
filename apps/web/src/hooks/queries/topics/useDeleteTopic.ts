import { deleteTopic, type ApiError } from '@forum/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';

export function useDeleteTopic(categoryId: number) {
  const queryClient = useQueryClient();

  return useMutation<void, ApiError, number>({
    mutationFn: (topicId) => deleteTopic(api, categoryId, topicId),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['topics', categoryId],
      });
    },
  });
}
