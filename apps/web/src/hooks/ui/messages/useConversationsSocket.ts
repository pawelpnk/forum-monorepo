import { useEffect } from 'react';
import type { Conversation, ConversationResponse } from '@forum/shared';
import { useQueryClient } from '@tanstack/react-query';
import { getAccessToken } from '../../../app/auth/authSession';
import { useAuth } from '../../../ui/auth/useAuth';

type ConversationUpdatedEvent = {
  event: 'conversation_updated';
  conversation_id: number;
  conversation: Conversation;
};

type CableEnvelope = {
  message?: ConversationUpdatedEvent;
};

type ConversationsCache = {
  conversations: Conversation[];
};

export function useConversationsSocket() {
  const queryClient = useQueryClient();
  const { status } = useAuth();
  const isAuthenticated = status === 'authenticated';
  const accessToken = getAccessToken();

  useEffect(() => {
    if (!isAuthenticated || !accessToken) return undefined;

    const socket = new WebSocket(conversationCableUrl(accessToken));
    const identifier = JSON.stringify({
      channel: 'CurrentUserConversationsChannel',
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

      updateConversationCache(queryClient, envelope.message.conversation);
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
  }, [accessToken, isAuthenticated, queryClient]);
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
      message: isConversationUpdatedEvent(message) ? message : undefined,
    };
  } catch {
    return null;
  }
}

function updateConversationCache(
  queryClient: ReturnType<typeof useQueryClient>,
  conversation: Conversation,
) {
  queryClient.setQueryData<ConversationsCache>(['conversations'], (current) => {
    const conversations = current?.conversations ?? [];
    const nextConversations = conversations.filter(
      (item) => item.id !== conversation.id,
    );

    return {
      conversations: sortConversations([conversation, ...nextConversations]),
    };
  });

  queryClient.setQueryData<ConversationResponse>(
    ['conversation', conversation.id],
    (current) => {
      if (!current) return current;

      return {
        conversation: {
          ...current.conversation,
          ...conversation,
          can_add_members: current.conversation.can_add_members,
        },
      };
    },
  );
}

function sortConversations(conversations: Conversation[]) {
  return [...conversations].sort((first, second) => {
    const firstTimestamp = conversationSortTimestamp(first);
    const secondTimestamp = conversationSortTimestamp(second);

    return secondTimestamp - firstTimestamp;
  });
}

function conversationSortTimestamp(conversation: Conversation) {
  return new Date(
    conversation.last_message?.created_at ?? conversation.updated_at,
  ).getTime();
}

function isConversationUpdatedEvent(
  value: unknown,
): value is ConversationUpdatedEvent {
  return (
    isRecord(value) &&
    value.event === 'conversation_updated' &&
    isRecord(value.conversation)
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}
