import { deleteCategory, type ApiError } from '@forum/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';

export function useDeleteCategory() {
  const queryClient = useQueryClient();

  return useMutation<void, ApiError, number>({
    mutationFn: (categoryId) => deleteCategory(api, categoryId),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['categories'],
      });
    },
  });
}
