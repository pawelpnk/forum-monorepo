import {
  disableEmailTwoFactor,
  type ApiError,
  type DisableEmailTwoFactorRequest,
  type MeResponse,
} from '@forum/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';
import { useAuth } from '../../../ui/auth/useAuth';

type Variables = {
  password: string;
};

export function useDisableEmailTwoFactor() {
  const queryClient = useQueryClient();
  const { setUser } = useAuth();

  return useMutation<MeResponse, ApiError, Variables>({
    mutationFn: ({ password }) =>
      disableEmailTwoFactor(api, disableEmailTwoFactorRequest(password)),
    onSuccess: (data) => {
      setUser(data.user);
      queryClient.setQueryData(['me'], data);
    },
  });
}

function disableEmailTwoFactorRequest(
  password: string,
): DisableEmailTwoFactorRequest {
  return {
    two_factor: {
      password,
    },
  };
}
