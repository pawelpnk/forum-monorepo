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
  images?: File[];
};

export function useCreateMessage() {
  const queryClient = useQueryClient();

  return useMutation<MessageResponse, ApiError, Variables>({
    mutationFn: ({ conversationId, body, images = [] }) => {
      if (images.length > 0) {
        return createMessage(api, conversationId, body, images);
      }

      return createMessage(api, conversationId, body);
    },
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
