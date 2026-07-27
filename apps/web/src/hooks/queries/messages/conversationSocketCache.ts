import type { QueryClient } from '@tanstack/react-query';
import type { Message, MessagesResponse } from '@forum/shared';
import type { ConversationSocketEvent } from '../../../utils/messages/conversationSocketEvents';

export function handleConversationSocketEvent(
  event: ConversationSocketEvent,
  currentUserId: number | null,
  queryClient: QueryClient,
) {
  if (event.event === 'message_created') {
    const message = {
      ...event.message,
      mine: event.message.author.id === currentUserId,
    };

    queryClient.setQueryData<MessagesResponse>(
      ['messages', event.conversation_id, null],
      (current) => {
        if (!current) return current;
        if (current.messages.some((item) => item.id === message.id)) {
          return current;
        }

        return {
          ...current,
          messages: [...current.messages, message],
        };
      },
    );
  }

  if (event.event === 'message_read') {
    updateMessages(queryClient, event.conversation_id, (message) =>
      markMessageRead(message, event.user_id, event.last_read_message_id),
    );
  }

  if (event.event === 'message_reacted') {
    updateMessages(queryClient, event.conversation_id, (message) => {
      if (message.id !== event.message_id) return message;

      return {
        ...message,
        heart_count: event.heart_count,
        hearted_by_current_user:
          currentUserId !== null &&
          event.hearted_user_ids.includes(currentUserId),
      };
    });
  }

  queryClient.invalidateQueries({ queryKey: ['conversations'] });
  queryClient.invalidateQueries({
    queryKey: ['conversation', event.conversation_id],
  });
}

function updateMessages(
  queryClient: QueryClient,
  conversationId: number,
  updateMessage: (message: Message) => Message,
) {
  queryClient.setQueriesData<MessagesResponse>(
    { queryKey: ['messages', conversationId] },
    (current) => {
      if (!current) return current;

      return {
        ...current,
        messages: current.messages.map(updateMessage),
      };
    },
  );
}

function markMessageRead(
  message: Message,
  userId: number,
  lastReadMessageId: number,
) {
  if (message.id > lastReadMessageId) return message;
  if (message.read_by.some((participant) => participant.id === userId)) {
    return message;
  }

  const reader = message.unread_by.find(
    (participant) => participant.id === userId,
  );
  if (!reader) return message;

  return {
    ...message,
    read_by: [...message.read_by, reader],
    unread_by: message.unread_by.filter(
      (participant) => participant.id !== userId,
    ),
  };
}
