import { getMe, type ApiError } from '@forum/shared';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../../app/api';

type MeResponse = Awaited<ReturnType<typeof getMe>>;

export function useMe(enabled = true) {
  return useQuery<MeResponse, ApiError>({
    queryKey: ['me'],
    queryFn: () => getMe(api),
    enabled,
    retry: false,
  });
}
