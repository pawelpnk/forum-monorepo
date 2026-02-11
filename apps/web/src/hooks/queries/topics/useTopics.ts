import { useQuery } from '@tanstack/react-query';
import { getCategoryTopics } from '@forum/shared';
import { api } from '../../../app/api';

export function useTopics(categoryId: number | null) {
  return useQuery({
    queryKey: ['topics', categoryId],
    queryFn: () => getCategoryTopics(api, categoryId as number),
    enabled: categoryId !== null,
  });
}
