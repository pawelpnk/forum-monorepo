import { useQuery } from '@tanstack/react-query';
import { getCategoryTopics, type ApiError } from '@forum/shared';
import { api } from '../../../app/api';

type TopicsResponse = Awaited<ReturnType<typeof getCategoryTopics>>;

export function useTopics(categoryId: number | null, page = 1, perPage = 20) {
  return useQuery<TopicsResponse, ApiError>({
    queryKey: ['topics', categoryId, page, perPage],
    queryFn: () => getCategoryTopics(api, categoryId as number, page, perPage),
    enabled: categoryId !== null,
  });
}
