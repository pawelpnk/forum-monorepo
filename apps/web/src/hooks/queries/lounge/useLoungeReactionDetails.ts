import {
  getLoungePostReactionDetails,
  getLoungeReplyReactionDetails,
  type ApiError,
  type ReactionDetails,
} from '@forum/shared';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../../app/api';

export type LoungeReactionDetailsTarget =
  | { type: 'lounge_post'; loungePostId: number }
  | { type: 'lounge_reply'; loungePostId: number; replyId: number };

export function useLoungeReactionDetails(
  target: LoungeReactionDetailsTarget,
  enabled: boolean,
) {
  return useQuery<ReactionDetails, ApiError>({
    queryKey: loungeReactionDetailsQueryKey(target),
    queryFn: () => getLoungeReactionDetails(target),
    enabled,
  });
}

function loungeReactionDetailsQueryKey(target: LoungeReactionDetailsTarget) {
  if (target.type === 'lounge_post') {
    return ['loungePostReactionDetails', target.loungePostId] as const;
  }

  return [
    'loungeReplyReactionDetails',
    target.loungePostId,
    target.replyId,
  ] as const;
}

function getLoungeReactionDetails(target: LoungeReactionDetailsTarget) {
  if (target.type === 'lounge_post') {
    return getLoungePostReactionDetails(api, target.loungePostId);
  }

  return getLoungeReplyReactionDetails(
    api,
    target.loungePostId,
    target.replyId,
  );
}
