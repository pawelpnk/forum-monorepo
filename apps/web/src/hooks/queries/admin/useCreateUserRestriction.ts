import {
  createUserRestriction,
  type ApiError,
  type PostingRestrictionArea,
  type RestrictionDurationOption,
  type RestrictionKind,
  type UserRestrictionResponse,
} from '@forum/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';

type Variables = {
  userId: number;
  kind: RestrictionKind;
  reason: string;
  duration: RestrictionDurationOption;
  blockedAreas: PostingRestrictionArea[];
};

export function useCreateUserRestriction() {
  const queryClient = useQueryClient();

  return useMutation<UserRestrictionResponse, ApiError, Variables>({
    mutationFn: ({ userId, kind, reason, duration, blockedAreas }) =>
      createUserRestriction(api, userId, {
        restriction: {
          kind,
          reason,
          duration,
          blocked_areas: blockedAreas,
        },
      }),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
      queryClient.invalidateQueries({
        queryKey: ['admin', 'users', variables.userId],
      });
    },
  });
}
