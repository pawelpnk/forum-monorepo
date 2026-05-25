import { useInfiniteQuery } from '@tanstack/react-query';
import { getNotifications, type ApiError } from '@forum/shared';
import { api } from '../../../app/api';

type NotificationsResponse = Awaited<ReturnType<typeof getNotifications>>;

export function useInfiniteNotifications(enabled: boolean) {
  const query = useInfiniteQuery<NotificationsResponse, ApiError>({
    queryKey: ['notificationsInfinite'],
    queryFn: ({ pageParam }) =>
      getNotifications(api, pageParam as number | null, 20),
    initialPageParam: null as number | null,
    getNextPageParam: (lastPage) =>
      lastPage.pagination.has_more ? lastPage.pagination.next_cursor : null,
    enabled,
  });

  return {
    ...query,
    notifications:
      query.data?.pages.flatMap((page) => page.notifications) ?? [],
  };
}
