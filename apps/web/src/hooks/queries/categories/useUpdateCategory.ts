import {
  type ApiError,
  type UpdateCategoryResponse,
  updateCategory,
} from '@forum/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';

type Variables = {
  categoryId: number;
  name: string;
};

export function useUpdateCategory() {
  const queryClient = useQueryClient();

  return useMutation<UpdateCategoryResponse, ApiError, Variables>({
    mutationFn: ({ categoryId, name }) => updateCategory(api, categoryId, name),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['categories'],
      });
    },
  });
}
