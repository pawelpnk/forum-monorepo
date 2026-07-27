import type {
  Notification,
  NotificationStreamEvent,
  NotificationsResponse,
} from '@forum/shared';
import type { InfiniteData, QueryClient } from '@tanstack/react-query';

export function handleNotificationStreamCacheEvent(
  event: NotificationStreamEvent,
  queryClient: QueryClient,
) {
  if (isAdminReportNotification(event.notification)) {
    queryClient.invalidateQueries({ queryKey: ['admin', 'reports'] });
    return;
  }

  if (isChatNotification(event.notification)) return;

  updateRegularNotificationCaches({
    queryClient,
    notification: event.notification,
    unreadCount: event.unread_count,
  });
}

function updateRegularNotificationCaches({
  queryClient,
  notification,
  unreadCount,
}: {
  queryClient: QueryClient;
  notification: Notification;
  unreadCount: number;
}) {
  queryClient.setQueryData(['notificationUnreadCount'], {
    unread_count: unreadCount,
  });
  queryClient.setQueriesData<NotificationsResponse>(
    { queryKey: ['notifications'] },
    (current) => mergeNotificationIntoResponse(current, notification),
  );
  queryClient.setQueryData<InfiniteData<NotificationsResponse>>(
    ['notificationsInfinite'],
    (current) => mergeNotificationIntoInfiniteData(current, notification),
  );
}

function mergeNotificationIntoResponse(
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

  return {
    ...current,
    notifications: mergeNotification(current.notifications, notification),
  };
}

function mergeNotificationIntoInfiniteData(
  current: InfiniteData<NotificationsResponse> | undefined,
  notification: Notification,
) {
  if (!current?.pages.length) return current;

  const [firstPage, ...restPages] = current.pages;

  return {
    ...current,
    pages: [
      {
        ...firstPage,
        notifications: mergeNotification(firstPage.notifications, notification),
      },
      ...restPages,
    ],
  };
}

function mergeNotification(
  notifications: Notification[],
  notification: Notification,
) {
  const notificationsById = new Map<number, Notification>();

  notifications.forEach((currentNotification) => {
    notificationsById.set(currentNotification.id, currentNotification);
  });
  notificationsById.set(notification.id, notification);

  return [...notificationsById.values()].sort(compareNotificationsNewestFirst);
}

function compareNotificationsNewestFirst(
  first: Notification,
  second: Notification,
) {
  const createdAtDifference =
    new Date(second.created_at).getTime() -
    new Date(first.created_at).getTime();

  return createdAtDifference || second.id - first.id;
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
