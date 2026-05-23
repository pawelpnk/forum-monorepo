import {
  createRoomConversation,
  type ApiError,
  type ConversationResponse,
} from '@forum/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';

type Variables = {
  title: string;
  userIds: number[];
};

export function useCreateRoomConversation() {
  const queryClient = useQueryClient();

  return useMutation<ConversationResponse, ApiError, Variables>({
    mutationFn: ({ title, userIds }) =>
      createRoomConversation(api, title, userIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
  });
}
