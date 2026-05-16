import {
  getUserFollows,
  type ApiError,
  type UserFollowsResponse,
} from '@forum/shared';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../../app/api';

export function useUserFollows(enabled = true) {
  return useQuery<UserFollowsResponse, ApiError>({
    queryKey: ['userFollows'],
    queryFn: () => getUserFollows(api),
    enabled,
  });
}
