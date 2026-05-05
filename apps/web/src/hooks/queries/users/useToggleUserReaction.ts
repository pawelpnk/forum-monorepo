import {
  type ApiError,
  type PublicUserProfile,
  type ReactionKind,
  toggleUserReaction,
} from '@forum/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';

export function useToggleUserReaction(username: string) {
  const queryClient = useQueryClient();

  return useMutation<PublicUserProfile, ApiError, { kind: ReactionKind }>({
    mutationFn: ({ kind }) => toggleUserReaction(api, username, kind),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['userProfile', username],
      });
    },
  });
}
