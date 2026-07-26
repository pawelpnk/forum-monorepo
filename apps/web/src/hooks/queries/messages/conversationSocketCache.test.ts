import { QueryClient } from '@tanstack/react-query';
import type { Message, MessagesResponse } from '@forum/shared';
import { describe, expect, it, vi } from 'vitest';
import { handleConversationSocketEvent } from './conversationSocketCache';
import { message } from './messageHookTestFixtures';

describe('handleConversationSocketEvent', () => {
  it('appends created messages and marks current user messages as mine', () => {
    const queryClient = new QueryClient();
    const newMessage = buildMessage({ id: 11, authorId: 1 });
    queryClient.setQueryData<MessagesResponse>(
      ['messages', 3, null],
      messagesResponse([message]),
    );

    handleConversationSocketEvent(
      {
        event: 'message_created',
        conversation_id: 3,
        message: newMessage,
      },
      1,
      queryClient,
    );

    const updated = queryClient.getQueryData<MessagesResponse>([
      'messages',
      3,
      null,
    ]);

    expect(updated?.messages).toHaveLength(2);
    expect(updated?.messages[1]).toMatchObject({
      id: 11,
      mine: true,
    });
  });

  it('does not append duplicate created messages', () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData<MessagesResponse>(
      ['messages', 3, null],
      messagesResponse([message]),
    );

    handleConversationSocketEvent(
      {
        event: 'message_created',
        conversation_id: 3,
        message,
      },
      1,
      queryClient,
    );

    const updated = queryClient.getQueryData<MessagesResponse>([
      'messages',
      3,
      null,
    ]);

    expect(updated?.messages).toHaveLength(1);
  });

  it('moves read participants from unread_by to read_by up to the last read message id', () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData<MessagesResponse>(
      ['messages', 3, null],
      messagesResponse([
        buildMessage({ id: 10, unreadByBob: true }),
        buildMessage({ id: 11, unreadByBob: true }),
      ]),
    );

    handleConversationSocketEvent(
      {
        event: 'message_read',
        conversation_id: 3,
        user_id: 2,
        last_read_message_id: 10,
      },
      1,
      queryClient,
    );

    const updated = queryClient.getQueryData<MessagesResponse>([
      'messages',
      3,
      null,
    ]);

    expect(updated?.messages[0].read_by).toContainEqual({
      id: 2,
      username: 'bob',
    });
    expect(updated?.messages[0].unread_by).toEqual([]);
    expect(updated?.messages[1].read_by).not.toContainEqual({
      id: 2,
      username: 'bob',
    });
    expect(updated?.messages[1].unread_by).toContainEqual({
      id: 2,
      username: 'bob',
    });
  });

  it('updates message reaction counts and current user reaction state', () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData<MessagesResponse>(
      ['messages', 3, null],
      messagesResponse([buildMessage({ id: 10 }), buildMessage({ id: 11 })]),
    );

    handleConversationSocketEvent(
      {
        event: 'message_reacted',
        conversation_id: 3,
        message_id: 10,
        heart_count: 4,
        hearted_user_ids: [1, 2],
      },
      1,
      queryClient,
    );

    const updated = queryClient.getQueryData<MessagesResponse>([
      'messages',
      3,
      null,
    ]);

    expect(updated?.messages[0]).toMatchObject({
      id: 10,
      heart_count: 4,
      hearted_by_current_user: true,
    });
    expect(updated?.messages[1]).toMatchObject({
      id: 11,
      heart_count: 0,
      hearted_by_current_user: false,
    });
  });

  it('invalidates the conversations list and conversation detail queries', () => {
    const queryClient = new QueryClient();
    const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries');

    handleConversationSocketEvent(
      {
        event: 'message_reacted',
        conversation_id: 3,
        message_id: 10,
        heart_count: 4,
        hearted_user_ids: [],
      },
      1,
      queryClient,
    );

    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: ['conversations'],
    });
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: ['conversation', 3],
    });
  });
});

function messagesResponse(messages: Message[]): MessagesResponse {
  return {
    messages,
    next_before_id: null,
    has_more: false,
  };
}

function buildMessage({
  id,
  authorId = 1,
  unreadByBob = false,
}: {
  id: number;
  authorId?: number;
  unreadByBob?: boolean;
}): Message {
  const bob = { id: 2, username: 'bob' };

  return {
    ...message,
    id,
    author: {
      id: authorId,
      username: authorId === 1 ? 'alice' : 'bob',
      role: 'member',
    },
    mine: false,
    heart_count: 0,
    hearted_by_current_user: false,
    read_by: unreadByBob ? [] : message.read_by,
    unread_by: unreadByBob ? [bob] : [],
  };
}
