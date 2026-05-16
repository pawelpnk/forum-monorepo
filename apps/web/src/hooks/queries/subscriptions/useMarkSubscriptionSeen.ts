import {
  markSubscriptionSeen,
  type ApiError,
  type SubscribableType,
} from '@forum/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';

type Variables = {
  subscribableType: SubscribableType;
  subscribableId: number;
  lastSeenRecordId?: number;
};

export function useMarkSubscriptionSeen() {
  const queryClient = useQueryClient();

  return useMutation<void, ApiError, Variables>({
    mutationFn: ({ subscribableType, subscribableId, lastSeenRecordId }) =>
      markSubscriptionSeen(
        api,
        subscribableType,
        subscribableId,
        lastSeenRecordId,
      ),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
    },
  });
}
