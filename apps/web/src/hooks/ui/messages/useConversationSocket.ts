import { useEffect } from 'react';
import type { Conversation, Message, MessagesResponse } from '@forum/shared';
import { useQueryClient } from '@tanstack/react-query';
import { getAccessToken } from '../../../app/auth/authSession';
import { useAuth } from '../../../ui/auth/useAuth';

type MessageCreatedEvent = {
  event: 'message_created';
  conversation_id: number;
  message: Message;
};

type MessageReadEvent = {
  event: 'message_read';
  conversation_id: number;
  user_id: number;
  last_read_message_id: number;
};

type MessageReactedEvent = {
  event: 'message_reacted';
  conversation_id: number;
  message_id: number;
  heart_count: number;
  hearted_user_ids: number[];
};

type ConversationUpdatedEvent = {
  event: 'conversation_updated';
  conversation_id: number;
  conversation: Conversation;
};

type ConversationSocketEvent =
  | MessageCreatedEvent
  | MessageReadEvent
  | MessageReactedEvent
  | ConversationUpdatedEvent;

type CableEnvelope = {
  type?: string;
  message?: ConversationSocketEvent;
};

export function useConversationSocket(conversationId: number | null) {
  const queryClient = useQueryClient();
  const { status, user } = useAuth();
  const currentUserId = user?.id ?? null;
  const isAuthenticated = status === 'authenticated';
  const accessToken = getAccessToken();

  useEffect(() => {
    if (!conversationId || !isAuthenticated || !accessToken) return undefined;

    const socket = new WebSocket(conversationCableUrl(accessToken));
    const identifier = JSON.stringify({
      channel: 'ConversationChannel',
      conversation_id: conversationId,
    });

    socket.addEventListener('open', () => {
      socket.send(
        JSON.stringify({
          command: 'subscribe',
          identifier,
        }),
      );
    });

    socket.addEventListener('message', (event: MessageEvent<string>) => {
      const envelope = parseCableEnvelope(event.data);
      if (!envelope?.message) return;

      handleSocketEvent(envelope.message, currentUserId, queryClient);
    });

    return () => {
      if (socket.readyState === WebSocket.OPEN) {
        socket.send(
          JSON.stringify({
            command: 'unsubscribe',
            identifier,
          }),
        );
      }

      socket.close();
    };
  }, [
    accessToken,
    conversationId,
    currentUserId,
    isAuthenticated,
    queryClient,
  ]);
}

function conversationCableUrl(accessToken: string) {
  const url = new URL('/api/cable', window.location.href);
  url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
  url.searchParams.set('token', accessToken);

  return url.toString();
}

function parseCableEnvelope(data: string): CableEnvelope | null {
  try {
    const parsed = JSON.parse(data) as unknown;
    if (!isRecord(parsed)) return null;

    const message = parsed.message;
    return {
      type: typeof parsed.type === 'string' ? parsed.type : undefined,
      message: isConversationSocketEvent(message) ? message : undefined,
    };
  } catch {
    return null;
  }
}

function handleSocketEvent(
  event: ConversationSocketEvent,
  currentUserId: number | null,
  queryClient: ReturnType<typeof useQueryClient>,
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
  queryClient: ReturnType<typeof useQueryClient>,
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

function isConversationSocketEvent(
  value: unknown,
): value is ConversationSocketEvent {
  if (!isRecord(value) || typeof value.event !== 'string') return false;

  return [
    'message_created',
    'message_read',
    'message_reacted',
    'conversation_updated',
  ].includes(value.event);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}
