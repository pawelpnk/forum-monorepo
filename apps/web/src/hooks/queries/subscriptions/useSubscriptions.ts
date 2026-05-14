import {
  getSubscriptions,
  type ApiError,
  type SubscriptionsResponse,
} from '@forum/shared';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../../app/api';

export function useSubscriptions(enabled = true) {
  return useQuery<SubscriptionsResponse, ApiError>({
    queryKey: ['subscriptions'],
    queryFn: () => getSubscriptions(api),
    enabled,
  });
}
