import type {
  Notification,
  NotificationStreamEvent,
  NotificationsResponse,
} from '@forum/shared';
import type { InfiniteData } from '@tanstack/react-query';
import { QueryClient } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';
import { handleNotificationStreamCacheEvent } from './notificationsStreamCache';

describe('handleNotificationStreamCacheEvent', () => {
  it('invalidates admin reports for admin report notifications', () => {
    const queryClient = createQueryClient();
    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries');

    handleNotificationStreamCacheEvent(
      notificationStreamEvent({
        kind: 'content_report',
        metadata: { target_type: 'admin_report' },
        notifiable_type: 'ContentReport',
      }),
      queryClient,
    );

    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['admin', 'reports'],
    });
    expect(
      queryClient.getQueryData(['notificationUnreadCount']),
    ).toBeUndefined();
  });

  it('ignores chat message notifications', () => {
    const queryClient = createQueryClient();

    handleNotificationStreamCacheEvent(
      notificationStreamEvent({
        kind: 'message',
        metadata: { target_type: 'conversation' },
        notifiable_type: 'Message',
      }),
      queryClient,
    );

    expect(
      queryClient.getQueryData(['notificationUnreadCount']),
    ).toBeUndefined();
    expect(queryClient.getQueryData(['notifications', 10])).toBeUndefined();
  });

  it('updates unread count for regular notifications', () => {
    const queryClient = createQueryClient();

    handleNotificationStreamCacheEvent(
      notificationStreamEvent({}, { unreadCount: 3 }),
      queryClient,
    );

    expect(queryClient.getQueryData(['notificationUnreadCount'])).toEqual({
      unread_count: 3,
    });
  });

  it('merges regular notifications into finite notification caches', () => {
    const queryClient = createQueryClient();
    const existingNotification = buildNotification({
      id: 1,
      created_at: '2026-05-03T10:00:00.000Z',
    });
    const incomingNotification = buildNotification({
      id: 2,
      created_at: '2026-05-03T10:05:00.000Z',
    });
    const currentResponse = notificationsResponse([existingNotification]);

    queryClient.setQueryData(['notifications', 10], currentResponse);

    handleNotificationStreamCacheEvent(
      notificationStreamEvent(incomingNotification),
      queryClient,
    );

    expect(queryClient.getQueryData(['notifications', 10])).toEqual({
      ...currentResponse,
      notifications: [incomingNotification, existingNotification],
    });
  });

  it('merges regular notifications into infinite notification caches', () => {
    const queryClient = createQueryClient();
    const existingNotification = buildNotification({
      id: 1,
      created_at: '2026-05-03T10:00:00.000Z',
    });
    const incomingNotification = buildNotification({
      id: 2,
      created_at: '2026-05-03T10:05:00.000Z',
    });
    const currentResponse = notificationsResponse([existingNotification]);
    const currentInfiniteData: InfiniteData<NotificationsResponse> = {
      pages: [currentResponse],
      pageParams: [null],
    };

    queryClient.setQueryData(['notificationsInfinite'], currentInfiniteData);

    handleNotificationStreamCacheEvent(
      notificationStreamEvent(incomingNotification),
      queryClient,
    );

    expect(queryClient.getQueryData(['notificationsInfinite'])).toEqual<
      InfiniteData<NotificationsResponse>
    >({
      pages: [
        {
          ...currentResponse,
          notifications: [incomingNotification, existingNotification],
        },
      ],
      pageParams: [null],
    });
  });

  it('replaces duplicate notification ids instead of duplicating them', () => {
    const queryClient = createQueryClient();
    const oldNotification = buildNotification({
      id: 4,
      read_at: null,
    });
    const updatedNotification = buildNotification({
      id: 4,
      read_at: '2026-05-03T10:10:00.000Z',
    });

    queryClient.setQueryData(
      ['notifications', 10],
      notificationsResponse([oldNotification]),
    );

    handleNotificationStreamCacheEvent(
      notificationStreamEvent(updatedNotification),
      queryClient,
    );

    expect(queryClient.getQueryData(['notifications', 10])).toEqual({
      notifications: [updatedNotification],
      pagination: {
        next_cursor: oldNotification.id,
        has_more: false,
      },
    });
  });

  it('sorts notifications newest first', () => {
    const queryClient = createQueryClient();
    const newestNotification = buildNotification({
      id: 3,
      created_at: '2026-05-03T10:10:00.000Z',
    });
    const oldestNotification = buildNotification({
      id: 1,
      created_at: '2026-05-03T10:00:00.000Z',
    });
    const incomingNotification = buildNotification({
      id: 2,
      created_at: '2026-05-03T10:05:00.000Z',
    });

    queryClient.setQueryData(
      ['notifications', 10],
      notificationsResponse([newestNotification, oldestNotification]),
    );

    handleNotificationStreamCacheEvent(
      notificationStreamEvent(incomingNotification),
      queryClient,
    );

    expect(queryClient.getQueryData(['notifications', 10])).toEqual({
      notifications: [
        newestNotification,
        incomingNotification,
        oldestNotification,
      ],
      pagination: {
        next_cursor: oldestNotification.id,
        has_more: false,
      },
    });
  });

  it('sorts equal created_at values by higher id first', () => {
    const queryClient = createQueryClient();
    const lowerIdNotification = buildNotification({
      id: 3,
      created_at: '2026-05-03T10:00:00.000Z',
    });
    const higherIdNotification = buildNotification({
      id: 9,
      created_at: '2026-05-03T10:00:00.000Z',
    });

    queryClient.setQueryData(
      ['notifications', 10],
      notificationsResponse([lowerIdNotification]),
    );

    handleNotificationStreamCacheEvent(
      notificationStreamEvent(higherIdNotification),
      queryClient,
    );

    expect(queryClient.getQueryData(['notifications', 10])).toEqual({
      notifications: [higherIdNotification, lowerIdNotification],
      pagination: {
        next_cursor: lowerIdNotification.id,
        has_more: false,
      },
    });
  });

  it('creates a finite response for an existing empty finite cache', () => {
    const queryClient = createQueryClient();
    const notification = buildNotification({ id: 8 });

    queryClient.getQueryCache().build(queryClient, {
      queryKey: ['notifications', 10],
    });

    handleNotificationStreamCacheEvent(
      notificationStreamEvent(notification),
      queryClient,
    );

    expect(queryClient.getQueryData(['notifications', 10])).toEqual({
      notifications: [notification],
      pagination: {
        next_cursor: notification.id,
        has_more: false,
      },
    });
  });

  it('leaves empty infinite data unchanged', () => {
    const queryClient = createQueryClient();
    const emptyInfiniteData: InfiniteData<NotificationsResponse> = {
      pages: [],
      pageParams: [],
    };

    queryClient.setQueryData(['notificationsInfinite'], emptyInfiniteData);

    handleNotificationStreamCacheEvent(notificationStreamEvent(), queryClient);

    expect(queryClient.getQueryData(['notificationsInfinite'])).toEqual(
      emptyInfiniteData,
    );
  });
});

function createQueryClient() {
  return new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
}

function notificationStreamEvent(
  notificationOverrides: Partial<Notification> = {},
  options: { unreadCount?: number } = {},
): NotificationStreamEvent {
  return {
    type: 'notification.created',
    notification: buildNotification(notificationOverrides),
    unread_count: options.unreadCount ?? 1,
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

function notificationsResponse(
  notifications: Notification[],
): NotificationsResponse {
  return {
    notifications,
    pagination: {
      next_cursor: notifications.at(-1)?.id ?? null,
      has_more: false,
    },
  };
}
