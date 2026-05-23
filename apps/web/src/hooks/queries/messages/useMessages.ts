import { getMessages, type ApiError } from '@forum/shared';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../../app/api';

type MessagesResponse = Awaited<ReturnType<typeof getMessages>>;

export function useMessages(
  conversationId: number | null,
  beforeId: number | null = null,
  enabled = true,
) {
  return useQuery<MessagesResponse, ApiError>({
    queryKey: ['messages', conversationId, beforeId],
    queryFn: () =>
      getMessages(api, conversationId ?? 0, {
        beforeId: beforeId ?? undefined,
      }),
    enabled: conversationId !== null && enabled,
  });
}
