import {
  signIn,
  type ApiError,
  type AuthResponse,
  type SignInRequest,
} from '@forum/shared';
import { useMutation } from '@tanstack/react-query';
import { api } from '../../../app/api';
import { useAuth } from '../../../ui/auth/useAuth';

export function useSignIn() {
  const { setSession } = useAuth();

  return useMutation<AuthResponse, ApiError, SignInRequest>({
    mutationFn: (body: SignInRequest) => signIn(api, body),
    onSuccess: (data) => {
      setSession({
        accessToken: data.access_token,
        user: data.user,
      });
    },
  });
}
