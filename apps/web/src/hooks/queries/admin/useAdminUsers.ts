import {
  getAdminUsers,
  type AdminUsersResponse,
  type ApiError,
} from '@forum/shared';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../../app/api';

export function useAdminUsers(enabled = true) {
  return useQuery<AdminUsersResponse, ApiError>({
    queryKey: ['admin', 'users'],
    queryFn: () => getAdminUsers(api),
    enabled,
  });
}
