import { QueryClient } from '@tanstack/react-query';
import type {
  Conversation,
  ConversationResponse,
  ConversationsResponse,
} from '@forum/shared';
import { describe, expect, it } from 'vitest';
import { updateConversationsSocketCache } from './conversationsSocketCache';
import { conversation } from './messageHookTestFixtures';

describe('updateConversationsSocketCache', () => {
  it('updates the conversations list, deduplicates by id, and sorts by newest last message', () => {
    const queryClient = new QueryClient();
    const olderConversation = buildConversation({
      id: 1,
      body: 'Older',
      timestamp: '2026-05-17T09:00:00Z',
    });
    const newerConversation = buildConversation({
      id: 2,
      body: 'Newer',
      timestamp: '2026-05-17T10:00:00Z',
    });
    const updatedConversation = buildConversation({
      id: 1,
      body: 'Live update',
      timestamp: '2026-05-17T11:00:00Z',
      unreadCount: 2,
    });
    queryClient.setQueryData<ConversationsResponse>(['conversations'], {
      conversations: [newerConversation, olderConversation],
    });

    updateConversationsSocketCache(queryClient, updatedConversation);

    const updated = queryClient.getQueryData<ConversationsResponse>([
      'conversations',
    ]);

    expect(updated?.conversations.map((item) => item.id)).toEqual([1, 2]);
    expect(updated?.conversations[0]).toMatchObject({
      id: 1,
      unread_count: 2,
    });
    expect(updated?.conversations[0].last_message?.body).toBe('Live update');
  });

  it('sorts conversations without a last message by updated_at', () => {
    const queryClient = new QueryClient();
    const olderConversation = buildConversation({
      id: 1,
      body: null,
      timestamp: '2026-05-17T09:00:00Z',
    });
    const newerConversation = buildConversation({
      id: 2,
      body: null,
      timestamp: '2026-05-17T10:00:00Z',
    });
    queryClient.setQueryData<ConversationsResponse>(['conversations'], {
      conversations: [olderConversation],
    });

    updateConversationsSocketCache(queryClient, newerConversation);

    const updated = queryClient.getQueryData<ConversationsResponse>([
      'conversations',
    ]);

    expect(updated?.conversations.map((item) => item.id)).toEqual([2, 1]);
  });

  it('updates existing conversation details and preserves can_add_members', () => {
    const queryClient = new QueryClient();
    const currentConversation = buildConversation({
      id: 1,
      body: 'Before',
      timestamp: '2026-05-17T09:00:00Z',
      canAddMembers: true,
    });
    const updatedConversation = buildConversation({
      id: 1,
      body: 'After',
      timestamp: '2026-05-17T10:00:00Z',
      canAddMembers: false,
    });
    queryClient.setQueryData<ConversationResponse>(['conversation', 1], {
      conversation: currentConversation,
    });

    updateConversationsSocketCache(queryClient, updatedConversation);

    const updated = queryClient.getQueryData<ConversationResponse>([
      'conversation',
      1,
    ]);

    expect(updated?.conversation.last_message?.body).toBe('After');
    expect(updated?.conversation.can_add_members).toBe(true);
  });

  it('does not create missing conversation detail cache entries', () => {
    const queryClient = new QueryClient();

    updateConversationsSocketCache(
      queryClient,
      buildConversation({
        id: 1,
        body: 'After',
        timestamp: '2026-05-17T10:00:00Z',
      }),
    );

    expect(queryClient.getQueryData(['conversation', 1])).toBeUndefined();
  });
});

function buildConversation({
  id,
  body,
  timestamp,
  unreadCount = 0,
  canAddMembers = false,
}: {
  id: number;
  body: string | null;
  timestamp: string;
  unreadCount?: number;
  canAddMembers?: boolean;
}): Conversation {
  return {
    ...conversation,
    id,
    title: `Conversation ${id}`,
    last_message:
      body === null
        ? null
        : {
            ...conversation.last_message!,
            id,
            body,
            created_at: timestamp,
          },
    unread_count: unreadCount,
    updated_at: timestamp,
    can_add_members: canAddMembers,
  };
}
