import {
  markAllNotificationsRead,
  type ApiError,
  type Notification,
  type NotificationsResponse,
  type UnreadCountResponse,
} from '@forum/shared';
import {
  type InfiniteData,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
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
      queryClient.setQueriesData(
        { queryKey: ['notifications'] },
        (current: NotificationsResponse | undefined) => {
          if (!current) return current;

          return {
            ...current,
            notifications: current.notifications.map(
              (notification): Notification => ({
                ...notification,
                read_at: notification.read_at ?? now,
              }),
            ),
          };
        },
      );
      queryClient.setQueryData<InfiniteData<NotificationsResponse>>(
        ['notificationsInfinite'],
        (current) => {
          if (!current) return current;

          return {
            ...current,
            pages: current.pages.map((page) => ({
              ...page,
              notifications: page.notifications.map(
                (notification): Notification => ({
                  ...notification,
                  read_at: notification.read_at ?? now,
                }),
              ),
            })),
          };
        },
      );
    },
  });
}
