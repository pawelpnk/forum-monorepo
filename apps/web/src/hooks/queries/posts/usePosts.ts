import { useQuery } from '@tanstack/react-query';
import { getTopicPosts, type ApiError } from '@forum/shared';

import { api } from '../../../app/api';

type TopicPostsResponse = Awaited<ReturnType<typeof getTopicPosts>>;

export function usePosts(topicId: number | null) {
  return useQuery<TopicPostsResponse, ApiError>({
    queryKey: ['posts', topicId],
    queryFn: () => getTopicPosts(api, topicId as number),
    enabled: topicId !== null,
  });
}
