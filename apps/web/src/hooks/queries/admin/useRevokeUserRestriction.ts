import {
  revokeUserRestriction,
  type ApiError,
  type UserRestrictionResponse,
} from '@forum/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';

type Variables = {
  userId: number;
  restrictionId: number;
};

export function useRevokeUserRestriction() {
  const queryClient = useQueryClient();

  return useMutation<UserRestrictionResponse, ApiError, Variables>({
    mutationFn: ({ restrictionId }) =>
      revokeUserRestriction(api, restrictionId),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
      queryClient.invalidateQueries({
        queryKey: ['admin', 'users', variables.userId],
      });
    },
  });
}
