import {
  addConversationMembers,
  type ApiError,
  type ConversationResponse,
} from '@forum/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';

type Variables = {
  conversationId: number;
  userIds: number[];
};

export function useAddConversationMembers() {
  const queryClient = useQueryClient();

  return useMutation<ConversationResponse, ApiError, Variables>({
    mutationFn: ({ conversationId, userIds }) =>
      addConversationMembers(api, conversationId, userIds),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
      queryClient.invalidateQueries({
        queryKey: ['conversation', variables.conversationId],
      });
    },
  });
}
