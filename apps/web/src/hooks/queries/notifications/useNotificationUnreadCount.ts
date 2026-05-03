import { getNotificationUnreadCount, type ApiError } from '@forum/shared';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../../app/api';

type UnreadCountResponse = Awaited<
  ReturnType<typeof getNotificationUnreadCount>
>;

export function useNotificationUnreadCount(enabled: boolean) {
  return useQuery<UnreadCountResponse, ApiError>({
    queryKey: ['notificationUnreadCount'],
    queryFn: () => getNotificationUnreadCount(api),
    enabled,
  });
}
