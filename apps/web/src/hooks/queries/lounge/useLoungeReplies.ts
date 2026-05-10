import { useQuery } from '@tanstack/react-query';
import { getLoungeReplies, type ApiError } from '@forum/shared';
import { api } from '../../../app/api';

type LoungeRepliesResponse = Awaited<ReturnType<typeof getLoungeReplies>>;

export function useLoungeReplies(loungePostId: number, enabled: boolean) {
  return useQuery<LoungeRepliesResponse, ApiError>({
    queryKey: ['loungeReplies', loungePostId],
    queryFn: () => getLoungeReplies(api, loungePostId),
    enabled,
  });
}
