import {
  deleteSubscription,
  type ApiError,
  type SubscribableType,
} from '@forum/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';

type Variables = {
  subscribableType: SubscribableType;
  subscribableId: number;
};

export function useDeleteSubscription() {
  const queryClient = useQueryClient();

  return useMutation<void, ApiError, Variables>({
    mutationFn: ({ subscribableType, subscribableId }) =>
      deleteSubscription(api, subscribableType, subscribableId),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
      queryClient.invalidateQueries({ queryKey: ['topics'] });
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      queryClient.invalidateQueries({ queryKey: ['loungePosts'] });
    },
  });
}
