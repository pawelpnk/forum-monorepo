import {
  signIn,
  type ApiError,
  type SignInRequest,
  type SignInResponse,
} from '@forum/shared';
import { useMutation } from '@tanstack/react-query';
import { rawApi } from '../../../app/api';
import { useAuth } from '../../../ui/auth/useAuth';
import { setRestrictionNoticeFromError } from '../../../ui/restrictions/restrictionNoticeStore';

export function useSignIn() {
  const { setSession } = useAuth();

  return useMutation<SignInResponse, ApiError, SignInRequest>({
    mutationFn: (body: SignInRequest) => signIn(rawApi, body),
    onSuccess: (data) => {
      if (!isAuthResponse(data)) return;

      setSession({
        accessToken: data.access_token,
        accessTokenExpiresAt: data.expires_at,
        user: data.user,
      });
    },
    onError: (error) => {
      setRestrictionNoticeFromError(error);
    },
  });
}

function isAuthResponse(data: SignInResponse) {
  return 'access_token' in data;
}
