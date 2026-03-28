import { useQuery } from '@tanstack/react-query';
import { getCategories, type ApiError } from '@forum/shared';
import { api } from '../../../app/api';

type CategoriesResponse = Awaited<ReturnType<typeof getCategories>>;

export function useCategories() {
  return useQuery<CategoriesResponse, ApiError>({
    queryKey: ['categories'],
    queryFn: () => getCategories(api),
  });
}
