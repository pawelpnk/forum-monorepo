import {
  startEmailTwoFactor,
  type ApiError,
  type StartEmailTwoFactorResponse,
} from '@forum/shared';
import { useMutation } from '@tanstack/react-query';
import { api } from '../../../app/api';

export function useStartEmailTwoFactor() {
  return useMutation<StartEmailTwoFactorResponse, ApiError, void>({
    mutationFn: () => startEmailTwoFactor(api),
  });
}
