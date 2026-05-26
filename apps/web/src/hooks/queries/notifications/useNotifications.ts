import { getNotifications, type ApiError } from '@forum/shared';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../../app/api';

type NotificationsResponse = Awaited<ReturnType<typeof getNotifications>>;

export function useNotifications(enabled: boolean, limit = 10) {
  return useQuery<NotificationsResponse, ApiError>({
    queryKey: ['notifications', limit],
    queryFn: () => getNotifications(api, null, limit),
    enabled,
  });
}
