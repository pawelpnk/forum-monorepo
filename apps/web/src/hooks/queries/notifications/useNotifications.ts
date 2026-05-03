import { getNotifications, type ApiError } from '@forum/shared';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../../app/api';

type NotificationsResponse = Awaited<ReturnType<typeof getNotifications>>;

export function useNotifications(enabled: boolean) {
  return useQuery<NotificationsResponse, ApiError>({
    queryKey: ['notifications'],
    queryFn: () => getNotifications(api),
    enabled,
  });
}
