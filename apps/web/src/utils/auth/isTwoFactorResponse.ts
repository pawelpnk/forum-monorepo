import type { SignInResponse } from '@forum/shared';

export function isTwoFactorResponse(
  data: SignInResponse,
): data is Extract<SignInResponse, { two_factor_required: true }> {
  return 'two_factor_required' in data;
}
