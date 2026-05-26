import {
  markNotificationRead,
  type ApiError,
  type MarkNotificationReadResponse,
  type NotificationsResponse,
} from '@forum/shared';
import {
  type InfiniteData,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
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
      queryClient.setQueriesData(
        { queryKey: ['notifications'] },
        (current: NotificationsResponse | undefined) => {
          if (!current) return current;

          return {
            ...current,
            notifications: current.notifications.map((notification) =>
              notification.id === data.notification.id
                ? data.notification
                : notification,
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
              notifications: page.notifications.map((notification) =>
                notification.id === data.notification.id
                  ? data.notification
                  : notification,
              ),
            })),
          };
        },
      );
    },
  });
}
