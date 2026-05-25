import {
  createLoungePost,
  type ApiError,
  type LoungePostResponse,
} from '@forum/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';

type Variables = {
  body: string;
  images?: File[];
};

type MutationVariables = string | Variables;

export function useCreateLoungePost() {
  const queryClient = useQueryClient();

  return useMutation<LoungePostResponse, ApiError, MutationVariables>({
    mutationFn: (variables) => {
      const normalizedVariables = normalizeVariables(variables);

      if ((normalizedVariables.images ?? []).length > 0) {
        return createLoungePost(
          api,
          normalizedVariables.body,
          normalizedVariables.images,
        );
      }

      return createLoungePost(api, normalizedVariables.body);
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['loungePosts'],
      });
    },
  });
}

function normalizeVariables(variables: MutationVariables): Variables {
  if (typeof variables === 'string') {
    return { body: variables };
  }

  return variables;
}
