import {
  createUserFollow,
  type ApiError,
  type UserFollowResponse,
} from '@forum/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';

type Variables = {
  followedId: number;
};

export function useCreateUserFollow() {
  const queryClient = useQueryClient();

  return useMutation<UserFollowResponse, ApiError, Variables>({
    mutationFn: ({ followedId }) => createUserFollow(api, followedId),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userFollows'] });
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
    },
  });
}
