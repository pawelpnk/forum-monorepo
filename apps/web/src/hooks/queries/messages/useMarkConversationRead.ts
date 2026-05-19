import {
  markConversationRead,
  type ApiError,
  type MarkConversationReadResponse,
} from '@forum/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';

type Variables = {
  conversationId: number;
  messageId: number;
};

export function useMarkConversationRead() {
  const queryClient = useQueryClient();

  return useMutation<MarkConversationReadResponse, ApiError, Variables>({
    mutationFn: ({ conversationId, messageId }) =>
      markConversationRead(api, conversationId, messageId),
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
