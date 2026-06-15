import { useQuery } from '@tanstack/react-query';
import { getLoungePost, type ApiError } from '@forum/shared';
import { api } from '../../../app/api';

type LoungePostResponse = Awaited<ReturnType<typeof getLoungePost>>;

export function useLoungePost(loungePostId: number | null) {
  return useQuery<LoungePostResponse, ApiError>({
    queryKey: ['loungePost', loungePostId],
    queryFn: () => getLoungePost(api, loungePostId as number),
    enabled: loungePostId !== null,
  });
}
