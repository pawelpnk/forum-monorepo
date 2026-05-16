import { deleteUserFollow, type ApiError } from '@forum/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';

type Variables = {
  followedId: number;
};

export function useDeleteUserFollow() {
  const queryClient = useQueryClient();

  return useMutation<void, ApiError, Variables>({
    mutationFn: ({ followedId }) => deleteUserFollow(api, followedId),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userFollows'] });
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
    },
  });
}
