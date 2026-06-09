import {
  getTwoFactorDemoEmails,
  type ApiError,
  type DemoEmailsResponse,
} from '@forum/shared';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../../app/api';

export function useTwoFactorDemoEmails(challengeToken: string | null) {
  return useQuery<DemoEmailsResponse, ApiError>({
    queryKey: ['two-factor', 'demo-emails', challengeToken],
    queryFn: () => getTwoFactorDemoEmails(api, challengeToken ?? ''),
    enabled: Boolean(challengeToken),
    retry: false,
  });
}
