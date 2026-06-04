import { useEffect } from 'react';
import type {
  Notification,
  NotificationStreamEvent,
  NotificationsResponse,
} from '@forum/shared';
import { type InfiniteData, useQueryClient } from '@tanstack/react-query';
import { getAccessToken } from '../../app/auth/authSession';
import { useAuth } from '../auth/useAuth';

export function useNotificationsStream() {
  const queryClient = useQueryClient();
  const { status } = useAuth();
  const isAuthenticated = status === 'authenticated';
  const accessToken = getAccessToken();

  useEffect(() => {
    if (!isAuthenticated || !accessToken) return undefined;

    const source = new EventSource(notificationsStreamUrl(accessToken), {
      withCredentials: true,
    });

    function handleCreated(event: MessageEvent<string>) {
      try {
        const parsed = JSON.parse(event.data) as NotificationStreamEvent;

        if (
          parsed.type !== 'notification.created' ||
          !parsed.notification ||
          typeof parsed.unread_count !== 'number'
        ) {
          return;
        }

        if (isAdminReportNotification(parsed.notification)) {
          queryClient.invalidateQueries({ queryKey: ['admin', 'reports'] });
          return;
        }

        if (isChatNotification(parsed.notification)) {
          return;
        }

        updateRegularNotificationCaches({
          queryClient,
          notification: parsed.notification,
          unreadCount: parsed.unread_count,
        });
      } catch {
        return;
      }
    }

    source.addEventListener('notification.created', handleCreated);

    return () => {
      source.removeEventListener('notification.created', handleCreated);
      source.close();
    };
  }, [accessToken, isAuthenticated, queryClient]);
}

function notificationsStreamUrl(accessToken: string) {
  const url = new URL('/api/notifications/stream', window.location.href);
  url.searchParams.set('token', accessToken);

  return `${url.pathname}${url.search}`;
}

function updateRegularNotificationCaches({
  queryClient,
  notification,
  unreadCount,
}: {
  queryClient: ReturnType<typeof useQueryClient>;
  notification: Notification;
  unreadCount: number;
}) {
  queryClient.setQueryData(['notificationUnreadCount'], {
    unread_count: unreadCount,
  });
  queryClient.setQueriesData<NotificationsResponse>(
    { queryKey: ['notifications'] },
    (current) => prependNotification(current, notification),
  );
  queryClient.setQueryData<NotificationsResponse>(
    ['notifications', 10],
    (current) => prependNotification(current, notification),
  );
  queryClient.setQueryData<InfiniteData<NotificationsResponse>>(
    ['notificationsInfinite'],
    (current) => prependNotificationToInfiniteData(current, notification),
  );
}

function prependNotification(
  current: NotificationsResponse | undefined,
  notification: Notification,
): NotificationsResponse {
  if (!current) {
    return {
      notifications: [notification],
      pagination: {
        next_cursor: notification.id,
        has_more: false,
      },
    };
  }

  const exists = current.notifications.some(
    (currentNotification) => currentNotification.id === notification.id,
  );

  if (exists) return current;

  return {
    ...current,
    notifications: [notification, ...current.notifications],
  };
}

function prependNotificationToInfiniteData(
  current: InfiniteData<NotificationsResponse> | undefined,
  notification: Notification,
) {
  if (!current?.pages.length) return current;

  const exists = current.pages.some((page) =>
    page.notifications.some(
      (currentNotification) => currentNotification.id === notification.id,
    ),
  );

  if (exists) return current;

  const [firstPage, ...restPages] = current.pages;

  return {
    ...current,
    pages: [
      {
        ...firstPage,
        notifications: [notification, ...firstPage.notifications],
      },
      ...restPages,
    ],
  };
}

function isChatNotification(
  notification: NotificationStreamEvent['notification'],
) {
  const targetType = notification.metadata.target_type;

  return notification.kind === 'message' || targetType === 'conversation';
}

function isAdminReportNotification(
  notification: NotificationStreamEvent['notification'],
) {
  const targetType = notification.metadata.target_type;

  return (
    notification.kind === 'content_report' || targetType === 'admin_report'
  );
}
