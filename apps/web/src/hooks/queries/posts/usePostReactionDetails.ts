import {
  getPostReactionDetails,
  type ApiError,
  type PostReactionDetails,
} from '@forum/shared';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../../app/api';

export function usePostReactionDetails(
  topicId: number,
  postId: number,
  enabled: boolean,
) {
  return useQuery<PostReactionDetails, ApiError>({
    queryKey: ['postReactionDetails', topicId, postId],
    queryFn: () => getPostReactionDetails(api, topicId, postId),
    enabled,
  });
}
