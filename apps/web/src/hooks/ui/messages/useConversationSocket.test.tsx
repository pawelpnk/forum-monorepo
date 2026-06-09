import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { PropsWithChildren } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { MessagesResponse } from '@forum/shared';
import { useConversationSocket } from './useConversationSocket';
import { message } from '../../queries/messages/messageHookTestFixtures';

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

describe('useConversationSocket', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    MockWebSocket.instances = [];
    vi.stubGlobal('WebSocket', MockWebSocket);
    getAccessTokenMock.mockReturnValue('token-123');
    useAuthMock.mockReturnValue({
      status: 'authenticated',
      user: { id: 1, email: 'alice@example.com', username: 'alice' },
    });
  });

  it('subscribes and unsubscribes from ConversationChannel', () => {
    const queryClient = new QueryClient();

    const { unmount } = renderHook(() => useConversationSocket(3), {
      wrapper: createWrapper(queryClient),
    });

    const socket = MockWebSocket.instances[0];
    expect(socket.url).toContain('/api/cable?token=token-123');

    socket.emitOpen();

    expect(JSON.parse(socket.sent[0])).toEqual({
      command: 'subscribe',
      identifier: JSON.stringify({
        channel: 'ConversationChannel',
        conversation_id: 3,
      }),
    });

    unmount();

    expect(JSON.parse(socket.sent[1])).toEqual({
      command: 'unsubscribe',
      identifier: JSON.stringify({
        channel: 'ConversationChannel',
        conversation_id: 3,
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

    renderHook(() => useConversationSocket(3), {
      wrapper: createWrapper(queryClient),
    });

    expect(MockWebSocket.instances).toHaveLength(0);
  });

  it('does not connect without an access token', () => {
    const queryClient = new QueryClient();
    getAccessTokenMock.mockReturnValue(null);

    renderHook(() => useConversationSocket(3), {
      wrapper: createWrapper(queryClient),
    });

    expect(MockWebSocket.instances).toHaveLength(0);
  });

  it('updates message read receipt cache events', async () => {
    const queryClient = new QueryClient();
    const initial: MessagesResponse = {
      messages: [message],
      next_before_id: null,
      has_more: false,
    };
    queryClient.setQueryData(['messages', 3, null], initial);

    renderHook(() => useConversationSocket(3), {
      wrapper: createWrapper(queryClient),
    });

    MockWebSocket.instances[0].emitMessage(
      JSON.stringify({
        message: {
          event: 'message_read',
          conversation_id: 3,
          user_id: 2,
          last_read_message_id: 10,
        },
      }),
    );

    await waitFor(() => {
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
    });
  });
});
