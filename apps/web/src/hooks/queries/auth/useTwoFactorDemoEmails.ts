import {
  getTwoFactorDemoEmails,
  type ApiError,
  type DemoEmailsResponse,
} from '@forum/shared';
import { useQuery } from '@tanstack/react-query';
import { rawApi } from '../../../app/api';

export function useTwoFactorDemoEmails(challengeToken: string | null) {
  return useQuery<DemoEmailsResponse, ApiError>({
    queryKey: ['two-factor', 'demo-emails', challengeToken],
    queryFn: () => getTwoFactorDemoEmails(rawApi, challengeToken ?? ''),
    enabled: Boolean(challengeToken),
    retry: false,
  });
}
