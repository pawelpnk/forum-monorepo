import { useQuery } from '@tanstack/react-query';
import { getCategories } from '@forum/shared';
import { api } from '../../../api';

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: () => getCategories(api),
  });
}
