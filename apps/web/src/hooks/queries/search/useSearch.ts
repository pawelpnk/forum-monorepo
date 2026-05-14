import { search, type ApiError } from '@forum/shared';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../../app/api';

type SearchResponse = Awaited<ReturnType<typeof search>>;

export function useSearch(query: string) {
  const trimmedQuery = query.trim();

  return useQuery<SearchResponse, ApiError>({
    queryKey: ['search', trimmedQuery],
    queryFn: () => search(api, trimmedQuery),
    enabled: trimmedQuery.length >= 2,
  });
}
