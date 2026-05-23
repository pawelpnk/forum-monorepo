import {
  createDirectConversation,
  type ApiError,
  type ConversationResponse,
} from '@forum/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';

type Variables = {
  userId: number;
};

export function useCreateDirectConversation() {
  const queryClient = useQueryClient();

  return useMutation<ConversationResponse, ApiError, Variables>({
    mutationFn: ({ userId }) => createDirectConversation(api, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
  });
}
