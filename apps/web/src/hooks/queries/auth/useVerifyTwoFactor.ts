import {
  verifyTwoFactor,
  type ApiError,
  type AuthResponse,
  type VerifyTwoFactorRequest,
} from '@forum/shared';
import { useMutation } from '@tanstack/react-query';
import { rawApi } from '../../../app/api';
import { useAuth } from '../../../ui/auth/useAuth';
import { setRestrictionNoticeFromError } from '../../../ui/restrictions/restrictionNoticeStore';

type Variables = {
  challengeToken: string;
  code: string;
};

export function useVerifyTwoFactor() {
  const { setSession } = useAuth();

  return useMutation<AuthResponse, ApiError, Variables>({
    mutationFn: ({ challengeToken, code }) =>
      verifyTwoFactor(rawApi, verifyTwoFactorRequest(challengeToken, code)),
    onSuccess: (data) => {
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

function verifyTwoFactorRequest(
  challengeToken: string,
  code: string,
): VerifyTwoFactorRequest {
  return {
    two_factor: {
      challenge_token: challengeToken,
      code,
    },
  };
}
