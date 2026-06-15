import { deleteLoungePost, type ApiError } from '@forum/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';

export function useDeleteLoungePost() {
  const queryClient = useQueryClient();

  return useMutation<void, ApiError, number>({
    mutationFn: (loungePostId) => deleteLoungePost(api, loungePostId),

    onSuccess: (_data, loungePostId) => {
      queryClient.invalidateQueries({
        queryKey: ['loungePosts'],
      });
      queryClient.invalidateQueries({
        queryKey: ['loungePost', loungePostId],
      });
    },
  });
}
