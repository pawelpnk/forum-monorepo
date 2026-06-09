import { getConversation, type ApiError } from '@forum/shared';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../../app/api';

type ConversationResponse = Awaited<ReturnType<typeof getConversation>>;

export function useConversation(conversationId: number | null, enabled = true) {
  return useQuery<ConversationResponse, ApiError>({
    queryKey: ['conversation', conversationId],
    queryFn: () => getConversation(api, conversationId ?? 0),
    enabled: conversationId !== null && enabled,
  });
}
