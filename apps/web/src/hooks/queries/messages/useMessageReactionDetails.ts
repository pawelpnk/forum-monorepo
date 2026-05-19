import { getMessageReactionDetails, type ApiError } from '@forum/shared';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../../app/api';

type MessageReactionDetails = Awaited<
  ReturnType<typeof getMessageReactionDetails>
>;

export function useMessageReactionDetails(
  conversationId: number,
  messageId: number,
  enabled: boolean,
) {
  return useQuery<MessageReactionDetails, ApiError>({
    queryKey: ['messageReactionDetails', conversationId, messageId],
    queryFn: () => getMessageReactionDetails(api, conversationId, messageId),
    enabled,
  });
}
