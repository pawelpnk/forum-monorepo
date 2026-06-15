import {
  deleteBookmark,
  type ApiError,
  type BookmarkableType,
} from '@forum/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';

type Variables = {
  bookmarkableType: BookmarkableType;
  bookmarkableId: number;
};

export function useDeleteBookmark() {
  const queryClient = useQueryClient();

  return useMutation<void, ApiError, Variables>({
    mutationFn: ({ bookmarkableType, bookmarkableId }) =>
      deleteBookmark(api, bookmarkableType, bookmarkableId),

    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['bookmarks'] });
      queryClient.invalidateQueries({ queryKey: ['topics'] });
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      queryClient.invalidateQueries({ queryKey: ['loungePosts'] });
      queryClient.invalidateQueries({ queryKey: ['loungeReplies'] });
      if (variables.bookmarkableType === 'LoungePost') {
        queryClient.invalidateQueries({
          queryKey: ['loungePost', variables.bookmarkableId],
        });
      }
    },
  });
}
