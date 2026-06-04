import { useEffect } from 'react';
import type {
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

  useEffect(() => {
    if (!isAuthenticated) return undefined;

    const source = new EventSource(notificationsStreamUrl(), {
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

        queryClient.setQueryData(['notificationUnreadCount'], {
          unread_count: parsed.unread_count,
        });
        queryClient.setQueriesData(
          { queryKey: ['notifications'] },
          (current: NotificationsResponse | undefined) => {
            if (!current) {
              return {
                notifications: [parsed.notification],
                pagination: {
                  next_cursor: parsed.notification.id,
                  has_more: false,
                },
              };
            }

            const exists = current.notifications.some(
              (notification) => notification.id === parsed.notification.id,
            );

            if (exists) {
              return current;
            }

            return {
              ...current,
              notifications: [parsed.notification, ...current.notifications],
            };
          },
        );
        queryClient.setQueryData<InfiniteData<NotificationsResponse>>(
          ['notificationsInfinite'],
          (current) => {
            if (!current?.pages.length) return current;

            const exists = current.pages.some((page) =>
              page.notifications.some(
                (notification) => notification.id === parsed.notification.id,
              ),
            );

            if (exists) return current;

            const [firstPage, ...restPages] = current.pages;

            return {
              ...current,
              pages: [
                {
                  ...firstPage,
                  notifications: [
                    parsed.notification,
                    ...firstPage.notifications,
                  ],
                },
                ...restPages,
              ],
            };
          },
        );
      } catch {
        return;
      }
    }

    source.addEventListener('notification.created', handleCreated);

    return () => {
      source.removeEventListener('notification.created', handleCreated);
      source.close();
    };
  }, [isAuthenticated, queryClient]);
}

function notificationsStreamUrl() {
  const url = new URL('/api/notifications/stream', window.location.href);
  const accessToken = getAccessToken();

  if (accessToken) {
    url.searchParams.set('token', accessToken);
  }

  return `${url.pathname}${url.search}`;
}

function isChatNotification(
  notification: NotificationStreamEvent['notification'],
) {
  return (
    notification.kind === 'message' ||
    notification.metadata.target_type === 'conversation'
  );
}

function isAdminReportNotification(
  notification: NotificationStreamEvent['notification'],
) {
  return (
    notification.kind === 'content_report' ||
    notification.metadata.target_type === 'admin_report'
  );
}
