import { useQuery } from '@tanstack/react-query';
import { getTopicPosts } from '@forum/shared';

import { api } from '../../../app/api';

export function usePosts(topicId: number | null) {
  return useQuery({
    queryKey: ['posts', topicId],
    queryFn: () => getTopicPosts(api, topicId as number),
    enabled: topicId !== null,
  });
}
