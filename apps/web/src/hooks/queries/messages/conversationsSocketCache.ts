import type { QueryClient } from '@tanstack/react-query';
import type { Conversation, ConversationResponse } from '@forum/shared';

type ConversationsCache = {
  conversations: Conversation[];
};

export function updateConversationsSocketCache(
  queryClient: QueryClient,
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
