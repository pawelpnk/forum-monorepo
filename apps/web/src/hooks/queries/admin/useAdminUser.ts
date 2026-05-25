import {
  getAdminUser,
  type AdminUserResponse,
  type ApiError,
} from '@forum/shared';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../../app/api';

export function useAdminUser(userId: number | null, enabled = true) {
  return useQuery<AdminUserResponse, ApiError>({
    queryKey: ['admin', 'users', userId],
    queryFn: () => getAdminUser(api, Number(userId)),
    enabled: enabled && userId !== null,
  });
}
