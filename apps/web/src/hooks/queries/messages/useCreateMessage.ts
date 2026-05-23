import {
  createMessage,
  type ApiError,
  type MessageResponse,
} from '@forum/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';

type Variables = {
  conversationId: number;
  body: string;
};

export function useCreateMessage() {
  const queryClient = useQueryClient();

  return useMutation<MessageResponse, ApiError, Variables>({
    mutationFn: ({ conversationId, body }) =>
      createMessage(api, conversationId, body),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
      queryClient.invalidateQueries({
        queryKey: ['conversation', variables.conversationId],
      });
      queryClient.invalidateQueries({
        queryKey: ['messages', variables.conversationId],
      });
    },
  });
}
