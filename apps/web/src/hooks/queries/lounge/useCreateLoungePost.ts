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
      const { body, images = [], poll } = normalizeVariables(variables);

      if (images.length > 0 || poll) {
        return createLoungePost(api, body, images, poll);
      }

      return createLoungePost(api, body);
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
