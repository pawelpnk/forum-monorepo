import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Notification, NotificationStreamEvent } from '@forum/shared';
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

describe('NotificationsStreamProvider', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    MockEventSource.instances = [];
    vi.stubGlobal('EventSource', MockEventSource);
    getAccessTokenMock.mockReturnValue(null);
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

    queryClient.setQueryData(['notificationUnreadCount'], { unread_count: 1 });
    queryClient.setQueryData(['notifications'], {
      notifications: [existingNotification],
      pagination: {
        next_cursor: existingNotification.id,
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

    expect(MockEventSource.instances[0]?.url).toBe('/api/notifications/stream');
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
    expect(queryClient.getQueryData(['notifications'])).toEqual({
      notifications: [incomingNotification, existingNotification],
      pagination: {
        next_cursor: existingNotification.id,
        has_more: false,
      },
    });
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

    queryClient.setQueryData(['notifications'], {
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
      expect(queryClient.getQueryData(['notifications'])).toEqual({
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
