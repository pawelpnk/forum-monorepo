import { getUserProfile } from '@forum/shared';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../../app/api';

export function useUserProfile(username: string | null) {
  return useQuery({
    queryKey: ['userProfile', username],
    queryFn: () => getUserProfile(api, username as string),
    enabled: username !== null && username.length > 0,
  });
}
