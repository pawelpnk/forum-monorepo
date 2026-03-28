import { useQuery } from '@tanstack/react-query';
import { getCategoryTopics, type ApiError } from '@forum/shared';
import { api } from '../../../app/api';

type TopicsResponse = Awaited<ReturnType<typeof getCategoryTopics>>;

export function useTopics(categoryId: number | null) {
  return useQuery<TopicsResponse, ApiError>({
    queryKey: ['topics', categoryId],
    queryFn: () => getCategoryTopics(api, categoryId as number),
    enabled: categoryId !== null,
  });
}
