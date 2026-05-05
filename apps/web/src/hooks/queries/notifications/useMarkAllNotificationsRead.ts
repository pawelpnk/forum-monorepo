import {
  markAllNotificationsRead,
  type ApiError,
  type Notification,
  type NotificationsResponse,
  type UnreadCountResponse,
} from '@forum/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();

  return useMutation<UnreadCountResponse, ApiError, void>({
    mutationFn: () => markAllNotificationsRead(api),
    onSuccess: () => {
      const now = new Date().toISOString();

      queryClient.setQueryData(['notificationUnreadCount'], {
        unread_count: 0,
      });
      queryClient.setQueryData(
        ['notifications'],
        (current: NotificationsResponse | undefined) => {
          if (!current) return current;

          return {
            notifications: current.notifications.map(
              (notification): Notification => ({
                ...notification,
                read_at: notification.read_at ?? now,
              }),
            ),
          };
        },
      );
    },
  });
}
