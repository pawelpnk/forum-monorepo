import {
  markNotificationRead,
  type ApiError,
  type MarkNotificationReadResponse,
  type NotificationsResponse,
} from '@forum/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();

  return useMutation<MarkNotificationReadResponse, ApiError, number>({
    mutationFn: (notificationId: number) =>
      markNotificationRead(api, notificationId),
    onSuccess: (data) => {
      queryClient.setQueryData(['notificationUnreadCount'], {
        unread_count: data.unread_count,
      });
      queryClient.setQueryData(
        ['notifications'],
        (current: NotificationsResponse | undefined) => {
          if (!current) {
            return { notifications: [data.notification] };
          }

          return {
            notifications: current.notifications.map((notification) =>
              notification.id === data.notification.id
                ? data.notification
                : notification,
            ),
          };
        },
      );
    },
  });
}
