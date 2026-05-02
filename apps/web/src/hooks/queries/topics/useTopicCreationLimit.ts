import {
  getTopicCreationLimit,
  type ApiError,
  type TopicCreationLimit,
} from '@forum/shared';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../../app/api';

export function useTopicCreationLimit(enabled: boolean) {
  return useQuery<TopicCreationLimit, ApiError>({
    queryKey: ['topicCreationLimit'],
    queryFn: () => getTopicCreationLimit(api),
    enabled,
  });
}
