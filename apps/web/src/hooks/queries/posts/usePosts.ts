import { useQuery } from '@tanstack/react-query';
import { getTopicPosts, type ApiError } from '@forum/shared';

import { api } from '../../../app/api';

type TopicPostsResponse = Awaited<ReturnType<typeof getTopicPosts>>;

export function usePosts(topicId: number | null, page = 1, perPage = 20) {
  return useQuery<TopicPostsResponse, ApiError>({
    queryKey: ['posts', topicId, page, perPage],
    queryFn: () => getTopicPosts(api, topicId as number, page, perPage),
    enabled: topicId !== null,
  });
}
