import {
  getLoungeReplyReactionDetails,
  type ApiError,
  type ReactionDetails,
} from '@forum/shared';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../../app/api';

export function useLoungeReplyReactionDetails(
  loungePostId: number,
  replyId: number,
  enabled: boolean,
) {
  return useQuery<ReactionDetails, ApiError>({
    queryKey: ['loungeReplyReactionDetails', loungePostId, replyId],
    queryFn: () => getLoungeReplyReactionDetails(api, loungePostId, replyId),
    enabled,
  });
}
