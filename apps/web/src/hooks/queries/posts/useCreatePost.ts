import {
  createPost,
  type ApiError,
  type CreatePollParams,
  type CreatePostResponse,
} from '@forum/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';

type Variables = {
  body: string;
  images?: File[];
  poll?: CreatePollParams;
};

type MutationVariables = string | Variables;

export function useCreatePost(topicId: number) {
  const queryClient = useQueryClient();

  return useMutation<CreatePostResponse, ApiError, MutationVariables>({
    mutationFn: (variables) => {
      const normalizedVariables = normalizeVariables(variables);

      if ((normalizedVariables.images ?? []).length > 0) {
        return createPost(
          api,
          topicId,
          normalizedVariables.body,
          normalizedVariables.images,
          normalizedVariables.poll,
        );
      }

      if (normalizedVariables.poll) {
        return createPost(
          api,
          topicId,
          normalizedVariables.body,
          [],
          normalizedVariables.poll,
        );
      }

      return createPost(api, topicId, normalizedVariables.body);
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['posts', topicId],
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
