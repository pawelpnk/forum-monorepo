import {
  confirmEmailTwoFactor,
  type ApiError,
  type ConfirmEmailTwoFactorRequest,
  type MeResponse,
} from '@forum/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';
import { useAuth } from '../../../ui/auth/useAuth';

type Variables = {
  challengeToken: string;
  code: string;
};

export function useConfirmEmailTwoFactor() {
  const queryClient = useQueryClient();
  const { setUser } = useAuth();

  return useMutation<MeResponse, ApiError, Variables>({
    mutationFn: ({ challengeToken, code }) =>
      confirmEmailTwoFactor(
        api,
        confirmEmailTwoFactorRequest(challengeToken, code),
      ),
    onSuccess: (data) => {
      setUser(data.user);
      queryClient.setQueryData(['me'], data);
    },
  });
}

function confirmEmailTwoFactorRequest(
  challengeToken: string,
  code: string,
): ConfirmEmailTwoFactorRequest {
  return {
    two_factor: {
      challenge_token: challengeToken,
      code,
    },
  };
}
