import { useQuery } from '@tanstack/react-query';
import { getLoungePosts, type ApiError } from '@forum/shared';
import { api } from '../../../app/api';

type LoungePostsResponse = Awaited<ReturnType<typeof getLoungePosts>>;

export function useLoungePosts() {
  return useQuery<LoungePostsResponse, ApiError>({
    queryKey: ['loungePosts'],
    queryFn: () => getLoungePosts(api),
  });
}
