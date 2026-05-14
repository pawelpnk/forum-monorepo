import {
  createCategory,
  type ApiError,
  type CreateCategoryResponse,
} from '@forum/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';

export function useCreateCategory() {
  const queryClient = useQueryClient();

  return useMutation<CreateCategoryResponse, ApiError, string>({
    mutationFn: (name) => createCategory(api, name),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['categories'],
      });
    },
  });
}
