import {
  signUp,
  type ApiError,
  type AuthResponse,
  type SignUpRequest,
} from '@forum/shared';
import { useMutation } from '@tanstack/react-query';
import { rawApi } from '../../../app/api';
import { useAuth } from '../../../ui/auth/useAuth';

export function useSignUp() {
  const { setSession } = useAuth();

  return useMutation<AuthResponse, ApiError, SignUpRequest>({
    mutationFn: (body: SignUpRequest) => signUp(rawApi, body),
    onSuccess: (data) => {
      setSession({
        accessToken: data.access_token,
        accessTokenExpiresAt: data.expires_at,
        user: data.user,
      });
    },
  });
}
