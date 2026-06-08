import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { PropsWithChildren } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type {
  Conversation,
  ConversationResponse,
  ConversationsResponse,
} from '@forum/shared';
import { useConversationsSocket } from './useConversationsSocket';
import { conversation } from '../../queries/messages/messageHookTestFixtures';

const useAuthMock = vi.hoisted(() => vi.fn());
const getAccessTokenMock = vi.hoisted(() => vi.fn());

vi.mock('../../../ui/auth/useAuth', () => ({
  useAuth: useAuthMock,
}));

vi.mock('../../../app/auth/authSession', () => ({
  getAccessToken: getAccessTokenMock,
}));

class MockWebSocket {
  static readonly OPEN = 1;
  static instances: MockWebSocket[] = [];

  readonly sent: string[] = [];
  readyState = MockWebSocket.OPEN;
  close = vi.fn();

  private readonly listeners: {
    open: Array<() => void>;
    message: Array<(event: MessageEvent<string>) => void>;
  } = {
    open: [],
    message: [],
  };

  constructor(readonly url: string) {
    MockWebSocket.instances.push(this);
  }

  addEventListener(type: 'open', listener: () => void): void;
  addEventListener(
    type: 'message',
    listener: (event: MessageEvent<string>) => void,
  ): void;
  addEventListener(
    type: 'open' | 'message',
    listener: (() => void) | ((event: MessageEvent<string>) => void),
  ) {
    if (type === 'open') {
      this.listeners.open.push(listener as () => void);
    } else {
      this.listeners.message.push(
        listener as (event: MessageEvent<string>) => void,
      );
    }
  }

  send(data: string) {
    this.sent.push(data);
  }

  emitOpen() {
    this.listeners.open.forEach((listener) => listener());
  }

  emitMessage(data: string) {
    const event = new MessageEvent<string>('message', { data });
    this.listeners.message.forEach((listener) => listener(event));
  }
}

function createWrapper(queryClient: QueryClient) {
  return function Wrapper({ children }: PropsWithChildren) {
    return (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
  };
}

describe('useConversationsSocket', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    MockWebSocket.instances = [];
    vi.stubGlobal('WebSocket', MockWebSocket);
    getAccessTokenMock.mockReturnValue('token-123');
    useAuthMock.mockReturnValue({
      status: 'authenticated',
      user: {
        id: 1,
        email: 'alice@example.com',
        username: 'alice',
        role: 'member',
      },
    });
  });

  it('subscribes and unsubscribes from the current user conversations channel', () => {
    const queryClient = new QueryClient();

    const { unmount } = renderHook(() => useConversationsSocket(), {
      wrapper: createWrapper(queryClient),
    });

    const socket = MockWebSocket.instances[0];
    expect(socket.url).toContain('/api/cable?token=token-123');

    socket.emitOpen();

    expect(JSON.parse(socket.sent[0])).toEqual({
      command: 'subscribe',
      identifier: JSON.stringify({
        channel: 'CurrentUserConversationsChannel',
      }),
    });

    unmount();

    expect(JSON.parse(socket.sent[1])).toEqual({
      command: 'unsubscribe',
      identifier: JSON.stringify({
        channel: 'CurrentUserConversationsChannel',
      }),
    });
    expect(socket.close).toHaveBeenCalledOnce();
  });

  it('does not connect while auth is bootstrapping', () => {
    const queryClient = new QueryClient();
    useAuthMock.mockReturnValue({
      status: 'bootstrapping',
      user: null,
    });

    renderHook(() => useConversationsSocket(), {
      wrapper: createWrapper(queryClient),
    });

    expect(MockWebSocket.instances).toHaveLength(0);
  });

  it('does not connect without an access token', () => {
    const queryClient = new QueryClient();
    getAccessTokenMock.mockReturnValue(null);

    renderHook(() => useConversationsSocket(), {
      wrapper: createWrapper(queryClient),
    });

    expect(MockWebSocket.instances).toHaveLength(0);
  });

  it('moves updated conversations to the top and preserves active details', async () => {
    const queryClient = new QueryClient();
    const olderConversation = buildConversation(
      1,
      'Older',
      '2026-05-17T09:00:00Z',
    );
    const newerConversation = buildConversation(
      2,
      'Newer',
      '2026-05-17T10:00:00Z',
    );
    const updatedConversation: Conversation = {
      ...olderConversation,
      unread_count: 2,
      last_message: {
        ...olderConversation.last_message!,
        id: 12,
        body: 'Live update',
        created_at: '2026-05-17T11:00:00Z',
      },
      updated_at: '2026-05-17T11:00:00Z',
    };

    queryClient.setQueryData<ConversationsResponse>(['conversations'], {
      conversations: [newerConversation, olderConversation],
    });
    queryClient.setQueryData<ConversationResponse>(['conversation', 1], {
      conversation: { ...olderConversation, can_add_members: true },
    });

    renderHook(() => useConversationsSocket(), {
      wrapper: createWrapper(queryClient),
    });

    MockWebSocket.instances[0].emitMessage(
      JSON.stringify({
        message: {
          event: 'conversation_updated',
          conversation_id: 1,
          conversation: updatedConversation,
        },
      }),
    );

    await waitFor(() => {
      const conversations = queryClient.getQueryData<ConversationsResponse>([
        'conversations',
      ]);
      const activeConversation = queryClient.getQueryData<ConversationResponse>(
        ['conversation', 1],
      );

      expect(conversations?.conversations.map((item) => item.id)).toEqual([
        1, 2,
      ]);
      expect(conversations?.conversations[0].unread_count).toBe(2);
      expect(conversations?.conversations[0].last_message?.body).toBe(
        'Live update',
      );
      expect(activeConversation?.conversation.last_message?.body).toBe(
        'Live update',
      );
      expect(activeConversation?.conversation.can_add_members).toBe(true);
    });
  });

  it('does not connect for guests', () => {
    const queryClient = new QueryClient();
    useAuthMock.mockReturnValue({
      status: 'guest',
      user: null,
    });

    renderHook(() => useConversationsSocket(), {
      wrapper: createWrapper(queryClient),
    });

    expect(MockWebSocket.instances).toHaveLength(0);
  });
});

function buildConversation(
  id: number,
  body: string,
  timestamp: string,
): Conversation {
  return {
    ...conversation,
    id,
    title: `Conversation ${id}`,
    unread_count: 0,
    last_message: {
      ...conversation.last_message!,
      id,
      body,
      created_at: timestamp,
    },
    updated_at: timestamp,
  };
}
