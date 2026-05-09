import {
  getLoungePostReactionDetails,
  type ApiError,
  type ReactionDetails,
} from '@forum/shared';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../../app/api';

export function useLoungePostReactionDetails(
  loungePostId: number,
  enabled: boolean,
) {
  return useQuery<ReactionDetails, ApiError>({
    queryKey: ['loungePostReactionDetails', loungePostId],
    queryFn: () => getLoungePostReactionDetails(api, loungePostId),
    enabled,
  });
}
