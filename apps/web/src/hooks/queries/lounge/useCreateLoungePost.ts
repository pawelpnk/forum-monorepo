import {
  createLoungePost,
  type ApiError,
  type CreatePollParams,
  type LoungePostResponse,
} from '@forum/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';

type Variables = {
  body: string;
  images?: File[];
  poll?: CreatePollParams;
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
          normalizedVariables.poll,
        );
      }

      if (normalizedVariables.poll) {
        return createLoungePost(
          api,
          normalizedVariables.body,
          [],
          normalizedVariables.poll,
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
