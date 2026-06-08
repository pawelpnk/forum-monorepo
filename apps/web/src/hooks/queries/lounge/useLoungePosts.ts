import { useInfiniteQuery } from '@tanstack/react-query';
import { getLoungePosts, type ApiError } from '@forum/shared';
import { api } from '../../../app/api';

type LoungePostsResponse = Awaited<ReturnType<typeof getLoungePosts>>;

export function useLoungePosts(enabled = true) {
  const query = useInfiniteQuery<LoungePostsResponse, ApiError>({
    queryKey: ['loungePosts'],
    queryFn: ({ pageParam }) => getLoungePosts(api, pageParam as number | null),
    initialPageParam: null as number | null,
    getNextPageParam: (lastPage) =>
      lastPage.pagination.has_more ? lastPage.pagination.next_cursor : null,
    enabled,
  });

  return {
    ...query,
    data: query.data
      ? {
          lounge_posts: query.data.pages.flatMap((page) => page.lounge_posts),
          pagination: query.data.pages.at(-1)?.pagination ?? {
            next_cursor: null,
            has_more: false,
          },
        }
      : undefined,
  };
}
