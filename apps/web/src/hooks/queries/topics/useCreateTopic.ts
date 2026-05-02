import {
  createTopic,
  type ApiError,
  type CreateTopicRequest,
  type CreateTopicResponse,
} from '@forum/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';

export function useCreateTopic(categoryId: number) {
  const queryClient = useQueryClient();

  return useMutation<CreateTopicResponse, ApiError, CreateTopicRequest>({
    mutationFn: (body) => createTopic(api, categoryId, body),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['topics', categoryId],
      });
      queryClient.invalidateQueries({ queryKey: ['topicCreationLimit'] });
    },
  });
}
