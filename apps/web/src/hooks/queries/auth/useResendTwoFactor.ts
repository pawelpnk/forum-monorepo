import {
  resendTwoFactor,
  type ApiError,
  type ResendTwoFactorRequest,
  type ResendTwoFactorResponse,
} from '@forum/shared';
import { useMutation } from '@tanstack/react-query';
import { rawApi } from '../../../app/api';

type Variables = {
  challengeToken: string;
};

export function useResendTwoFactor() {
  return useMutation<ResendTwoFactorResponse, ApiError, Variables>({
    mutationFn: ({ challengeToken }) =>
      resendTwoFactor(rawApi, resendTwoFactorRequest(challengeToken)),
  });
}

function resendTwoFactorRequest(
  challengeToken: string,
): ResendTwoFactorRequest {
  return {
    two_factor: {
      challenge_token: challengeToken,
    },
  };
}
