import { getConversations, type ApiError } from '@forum/shared';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../../app/api';

type ConversationsResponse = Awaited<ReturnType<typeof getConversations>>;

export function useConversations(enabled = true) {
  return useQuery<ConversationsResponse, ApiError>({
    queryKey: ['conversations'],
    queryFn: () => getConversations(api),
    enabled,
  });
}
