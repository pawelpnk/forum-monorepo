import {
  signUp,
  type ApiError,
  type AuthResponse,
  type SignUpRequest,
} from '@forum/shared';
import { useMutation } from '@tanstack/react-query';
import { api } from '../../../app/api';
import { useAuth } from '../../../app/auth/AuthContext';

export function useSignUp() {
  const { setSession } = useAuth();

  return useMutation<AuthResponse, ApiError, SignUpRequest>({
    mutationFn: (body: SignUpRequest) => signUp(api, body),
    onSuccess: (data) => {
      setSession({
        accessToken: data.access_token,
        user: data.user,
      });
    },
  });
}
