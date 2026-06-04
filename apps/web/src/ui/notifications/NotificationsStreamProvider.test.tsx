import React from 'react';
import {
  type InfiniteData,
  QueryClient,
  QueryClientProvider,
  useQuery,
} from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type {
  Notification,
  NotificationStreamEvent,
  NotificationsResponse,
  UnreadCountResponse,
} from '@forum/shared';
import { NotificationsStreamProvider } from './NotificationsStreamProvider';
import { useAuth } from '../auth/useAuth';

const getAccessTokenMock = vi.hoisted(() => vi.fn());

vi.mock('../auth/useAuth', () => ({
  useAuth: vi.fn(),
}));

vi.mock('../../app/auth/authSession', () => ({
  getAccessToken: getAccessTokenMock,
}));

type UseAuthReturn = ReturnType<typeof useAuth>;

function createUseAuthMock(
  overrides: Partial<UseAuthReturn> = {},
): UseAuthReturn {
  return {
    user: null,
    status: 'guest',
    setSession: vi.fn(),
    setUser: vi.fn(),
    setStatus: vi.fn(),
    clearSession: vi.fn(),
    ...overrides,
  };
}

function buildNotification(
  overrides: Partial<Notification> = {},
): Notification {
  return {
    id: 4,
    kind: 'mention',
    read_at: null,
    created_at: '2026-05-03T10:00:00.000Z',
    metadata: {
      topic_id: 7,
      post_id: 8,
      excerpt: 'Hi there',
      actor_username: 'alice',
    },
    notifiable_type: 'Post',
    notifiable_id: 8,
    actor: {
      id: 2,
      username: 'alice',
    },
    ...overrides,
  };
}

class MockEventSource {
  static instances: MockEventSource[] = [];

  url: string;
  withCredentials: boolean;
  listeners = new Map<string, EventListener[]>();
  close = vi.fn();

  constructor(url: string, init?: EventSourceInit) {
    this.url = url;
    this.withCredentials = init?.withCredentials ?? false;
    MockEventSource.instances.push(this);
  }

  addEventListener(type: string, listener: EventListener) {
    const current = this.listeners.get(type) ?? [];
    current.push(listener);
    this.listeners.set(type, current);
  }

  removeEventListener(type: string, listener: EventListener) {
    const current = this.listeners.get(type) ?? [];
    this.listeners.set(
      type,
      current.filter((currentListener) => currentListener !== listener),
    );
  }

  emit(type: string, data: string) {
    const event = new MessageEvent(type, { data });
    const listeners = this.listeners.get(type) ?? [];

    listeners.forEach((listener) => listener(event));
  }
}

function NotificationCacheProbe() {
  const unreadCount = useQuery<UnreadCountResponse>({
    queryKey: ['notificationUnreadCount'],
    queryFn: async () => ({ unread_count: 0 }),
    enabled: false,
  });
  const notifications = useQuery<NotificationsResponse>({
    queryKey: ['notifications', 10],
    queryFn: async () => ({
      notifications: [],
      pagination: { next_cursor: null, has_more: false },
    }),
    enabled: false,
  });

  return (
    <div>
      <span>Unread: {unreadCount.data?.unread_count ?? 0}</span>
      <span>
        Notifications: {notifications.data?.notifications.length ?? 0}
      </span>
    </div>
  );
}

describe('NotificationsStreamProvider', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    MockEventSource.instances = [];
    vi.stubGlobal('EventSource', MockEventSource);
    getAccessTokenMock.mockReturnValue('access-token');
    vi.mocked(useAuth).mockReturnValue(createUseAuthMock());
  });

  it('updates unread count and prepends notification on notification.created', async () => {
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        status: 'authenticated',
        user: { id: 1, email: 'user@example.com', username: 'user' },
      }),
    );

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const existingNotification = buildNotification({ id: 1 });
    const incomingNotification = buildNotification({ id: 9 });
    const notificationsResponse: NotificationsResponse = {
      notifications: [existingNotification],
      pagination: {
        next_cursor: existingNotification.id,
        has_more: false,
      },
    };
    const infiniteNotificationsResponse: InfiniteData<NotificationsResponse> = {
      pages: [notificationsResponse],
      pageParams: [null],
    };

    queryClient.setQueryData(['notificationUnreadCount'], { unread_count: 1 });
    queryClient.setQueryData(['notifications', 10], notificationsResponse);
    queryClient.setQueryData(
      ['notificationsInfinite'],
      infiniteNotificationsResponse,
    );

    render(
      <QueryClientProvider client={queryClient}>
        <NotificationsStreamProvider>
          <div>child</div>
        </NotificationsStreamProvider>
      </QueryClientProvider>,
    );

    expect(MockEventSource.instances[0]?.url).toBe(
      '/api/notifications/stream?token=access-token',
    );
    expect(MockEventSource.instances[0]?.withCredentials).toBe(true);

    const payload: NotificationStreamEvent = {
      type: 'notification.created',
      notification: incomingNotification,
      unread_count: 2,
    };

    MockEventSource.instances[0]?.emit(
      'notification.created',
      JSON.stringify(payload),
    );

    await waitFor(() => {
      expect(queryClient.getQueryData(['notificationUnreadCount'])).toEqual({
        unread_count: 2,
      });
    });
    expect(queryClient.getQueryData(['notifications', 10])).toEqual({
      notifications: [incomingNotification, existingNotification],
      pagination: {
        next_cursor: existingNotification.id,
        has_more: false,
      },
    });
    expect(
      queryClient.getQueryData<InfiniteData<NotificationsResponse>>([
        'notificationsInfinite',
      ]),
    ).toEqual({
      pages: [
        {
          notifications: [incomingNotification, existingNotification],
          pagination: {
            next_cursor: existingNotification.id,
            has_more: false,
          },
        },
      ],
      pageParams: [null],
    });
  });

  it('updates mounted bell and dropdown cache subscribers on incoming SSE event', async () => {
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        status: 'authenticated',
        user: { id: 1, email: 'user@example.com', username: 'user' },
      }),
    );

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    queryClient.setQueryData(['notificationUnreadCount'], { unread_count: 0 });
    queryClient.setQueryData(['notifications', 10], {
      notifications: [],
      pagination: {
        next_cursor: null,
        has_more: false,
      },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <NotificationsStreamProvider>
          <NotificationCacheProbe />
        </NotificationsStreamProvider>
      </QueryClientProvider>,
    );

    expect(screen.getByText('Unread: 0')).toBeInTheDocument();
    expect(screen.getByText('Notifications: 0')).toBeInTheDocument();

    MockEventSource.instances[0]?.emit(
      'notification.created',
      JSON.stringify({
        type: 'notification.created',
        notification: buildNotification({ id: 21 }),
        unread_count: 1,
      }),
    );

    await waitFor(() => {
      expect(screen.getByText('Unread: 1')).toBeInTheDocument();
    });
    expect(screen.getByText('Notifications: 1')).toBeInTheDocument();
  });

  it('ignores default message events because the backend sends notification.created', async () => {
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        status: 'authenticated',
        user: { id: 1, email: 'user@example.com', username: 'user' },
      }),
    );

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <NotificationsStreamProvider>
          <NotificationCacheProbe />
        </NotificationsStreamProvider>
      </QueryClientProvider>,
    );

    MockEventSource.instances[0]?.emit(
      'message',
      JSON.stringify({
        type: 'notification.created',
        notification: buildNotification({ id: 22 }),
        unread_count: 2,
      }),
    );

    expect(screen.getByText('Unread: 0')).toBeInTheDocument();
    expect(screen.getByText('Notifications: 0')).toBeInTheDocument();
  });

  it('includes restored access token in stream URL', () => {
    getAccessTokenMock.mockReturnValue('restored-token');
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        status: 'authenticated',
        user: { id: 1, email: 'user@example.com', username: 'user' },
      }),
    );

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <NotificationsStreamProvider>
          <div>child</div>
        </NotificationsStreamProvider>
      </QueryClientProvider>,
    );

    expect(MockEventSource.instances[0]?.url).toBe(
      '/api/notifications/stream?token=restored-token',
    );
  });

  it('does not start a stream without an access token', () => {
    getAccessTokenMock.mockReturnValue(null);
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        status: 'authenticated',
        user: { id: 1, email: 'user@example.com', username: 'user' },
      }),
    );

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <NotificationsStreamProvider>
          <div>child</div>
        </NotificationsStreamProvider>
      </QueryClientProvider>,
    );

    expect(MockEventSource.instances).toHaveLength(0);
  });

  it('starts the stream after login', () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    const { rerender } = render(
      <QueryClientProvider client={queryClient}>
        <NotificationsStreamProvider>
          <div>child</div>
        </NotificationsStreamProvider>
      </QueryClientProvider>,
    );

    expect(MockEventSource.instances).toHaveLength(0);

    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        status: 'authenticated',
        user: { id: 1, email: 'user@example.com', username: 'user' },
      }),
    );

    rerender(
      <QueryClientProvider client={queryClient}>
        <NotificationsStreamProvider>
          <div>child</div>
        </NotificationsStreamProvider>
      </QueryClientProvider>,
    );

    expect(MockEventSource.instances).toHaveLength(1);
    expect(MockEventSource.instances[0]?.url).toBe(
      '/api/notifications/stream?token=access-token',
    );
  });

  it('restarts the stream when the restored token changes', () => {
    getAccessTokenMock.mockReturnValue('first-token');
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        status: 'authenticated',
        user: { id: 1, email: 'user@example.com', username: 'user' },
      }),
    );

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    const { rerender } = render(
      <QueryClientProvider client={queryClient}>
        <NotificationsStreamProvider>
          <div>child</div>
        </NotificationsStreamProvider>
      </QueryClientProvider>,
    );

    const firstSource = MockEventSource.instances[0];

    getAccessTokenMock.mockReturnValue('second-token');

    rerender(
      <QueryClientProvider client={queryClient}>
        <NotificationsStreamProvider>
          <div>child</div>
        </NotificationsStreamProvider>
      </QueryClientProvider>,
    );

    expect(firstSource?.close).toHaveBeenCalledTimes(1);
    expect(MockEventSource.instances[1]?.url).toBe(
      '/api/notifications/stream?token=second-token',
    );
  });

  it('does not duplicate a notification already in cache', async () => {
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        status: 'authenticated',
        user: { id: 1, email: 'user@example.com', username: 'user' },
      }),
    );

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const notification = buildNotification({ id: 6 });

    queryClient.setQueryData(['notifications', 10], {
      notifications: [notification],
      pagination: {
        next_cursor: notification.id,
        has_more: false,
      },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <NotificationsStreamProvider>
          <div>child</div>
        </NotificationsStreamProvider>
      </QueryClientProvider>,
    );

    const payload: NotificationStreamEvent = {
      type: 'notification.created',
      notification,
      unread_count: 1,
    };

    MockEventSource.instances[0]?.emit(
      'notification.created',
      JSON.stringify(payload),
    );

    await waitFor(() => {
      expect(queryClient.getQueryData(['notifications', 10])).toEqual({
        notifications: [notification],
        pagination: {
          next_cursor: notification.id,
          has_more: false,
        },
      });
    });
  });

  it('invalidates admin reports for report notifications', async () => {
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        status: 'authenticated',
        user: {
          id: 1,
          email: 'admin@example.com',
          username: 'admin',
          role: 'admin',
        },
      }),
    );

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries');
    const notification = buildNotification({
      kind: 'content_report',
      metadata: {
        report_id: 11,
        reportable_type: 'Post',
        reportable_id: 8,
        target_type: 'admin_report',
      },
      notifiable_type: 'ContentReport',
      notifiable_id: 11,
    });

    render(
      <QueryClientProvider client={queryClient}>
        <NotificationsStreamProvider>
          <div>child</div>
        </NotificationsStreamProvider>
      </QueryClientProvider>,
    );

    MockEventSource.instances[0]?.emit(
      'notification.created',
      JSON.stringify({
        type: 'notification.created',
        notification,
        unread_count: 1,
      } satisfies NotificationStreamEvent),
    );

    await waitFor(() => {
      expect(invalidateQueriesSpy).toHaveBeenCalledWith({
        queryKey: ['admin', 'reports'],
      });
    });
    expect(
      queryClient.getQueryData(['notificationUnreadCount']),
    ).toBeUndefined();
  });

  it('keeps message notifications out of the regular notifications cache', async () => {
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        status: 'authenticated',
        user: { id: 1, email: 'user@example.com', username: 'user' },
      }),
    );

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const notification = buildNotification({
      kind: 'message',
      metadata: {
        conversation_id: 5,
        target_type: 'conversation',
      },
      notifiable_type: 'Message',
      notifiable_id: 12,
    });

    render(
      <QueryClientProvider client={queryClient}>
        <NotificationsStreamProvider>
          <div>child</div>
        </NotificationsStreamProvider>
      </QueryClientProvider>,
    );

    MockEventSource.instances[0]?.emit(
      'notification.created',
      JSON.stringify({
        type: 'notification.created',
        notification,
        unread_count: 1,
      } satisfies NotificationStreamEvent),
    );

    await waitFor(() => {
      expect(
        queryClient.getQueryData(['notificationUnreadCount']),
      ).toBeUndefined();
    });
    expect(queryClient.getQueryData(['notifications', 10])).toBeUndefined();
  });

  it('closes EventSource on unmount and logout', () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        status: 'authenticated',
        user: { id: 1, email: 'user@example.com', username: 'user' },
      }),
    );

    const { rerender, unmount } = render(
      <QueryClientProvider client={queryClient}>
        <NotificationsStreamProvider>
          <div>child</div>
        </NotificationsStreamProvider>
      </QueryClientProvider>,
    );

    const source = MockEventSource.instances[0];

    vi.mocked(useAuth).mockReturnValue(createUseAuthMock());

    rerender(
      <QueryClientProvider client={queryClient}>
        <NotificationsStreamProvider>
          <div>child</div>
        </NotificationsStreamProvider>
      </QueryClientProvider>,
    );

    expect(source?.close).toHaveBeenCalledTimes(1);

    unmount();

    expect(source?.close).toHaveBeenCalledTimes(1);
  });
});
