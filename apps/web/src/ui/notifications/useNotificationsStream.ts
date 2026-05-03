import { useEffect } from 'react';
import type { NotificationStreamEvent } from '@forum/shared';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../auth/useAuth';

export function useNotificationsStream() {
  const queryClient = useQueryClient();
  const { status } = useAuth();
  const isAuthenticated = status === 'authenticated';

  useEffect(() => {
    if (!isAuthenticated) return undefined;

    const source = new EventSource('/api/notifications/stream', {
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

        queryClient.setQueryData(['notificationUnreadCount'], {
          unread_count: parsed.unread_count,
        });
        queryClient.setQueryData(
          ['notifications'],
          (
            current:
              | { notifications: NotificationStreamEvent['notification'][] }
              | undefined,
          ) => {
            if (!current) {
              return { notifications: [parsed.notification] };
            }

            const exists = current.notifications.some(
              (notification) => notification.id === parsed.notification.id,
            );

            if (exists) {
              return current;
            }

            return {
              notifications: [parsed.notification, ...current.notifications],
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
