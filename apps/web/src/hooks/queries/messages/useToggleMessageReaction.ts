import {
  toggleMessageReaction,
  type ApiError,
  type MessageResponse,
} from '@forum/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';

type Variables = {
  conversationId: number;
  messageId: number;
};

export function useToggleMessageReaction() {
  const queryClient = useQueryClient();

  return useMutation<MessageResponse, ApiError, Variables>({
    mutationFn: ({ conversationId, messageId }) =>
      toggleMessageReaction(api, conversationId, messageId, 'heart'),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
      queryClient.invalidateQueries({
        queryKey: ['messages', variables.conversationId],
      });
      queryClient.invalidateQueries({
        queryKey: [
          'messageReactionDetails',
          variables.conversationId,
          variables.messageId,
        ],
      });
    },
  });
}
