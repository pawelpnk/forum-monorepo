import {
  createSubscription,
  type ApiError,
  type SubscribableType,
  type SubscriptionResponse,
} from '@forum/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';

type Variables = {
  subscribableType: SubscribableType;
  subscribableId: number;
};

export function useCreateSubscription() {
  const queryClient = useQueryClient();

  return useMutation<SubscriptionResponse, ApiError, Variables>({
    mutationFn: ({ subscribableType, subscribableId }) =>
      createSubscription(api, subscribableType, subscribableId),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
      queryClient.invalidateQueries({ queryKey: ['topics'] });
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      queryClient.invalidateQueries({ queryKey: ['loungePosts'] });
    },
  });
}
