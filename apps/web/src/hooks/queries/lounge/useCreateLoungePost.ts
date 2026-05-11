import {
  createLoungePost,
  type ApiError,
  type LoungePostResponse,
} from '@forum/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';

export function useCreateLoungePost() {
  const queryClient = useQueryClient();

  return useMutation<LoungePostResponse, ApiError, string>({
    mutationFn: (body) => createLoungePost(api, body),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['loungePosts'],
      });
    },
  });
}
