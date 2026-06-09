import {
  getDemoEmails,
  type ApiError,
  type DemoEmailsResponse,
} from '@forum/shared';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../../app/api';

type Options = {
  recipientEmail?: string;
  kind?: string;
  limit?: number;
};

export function useDemoEmails(enabled: boolean, options: Options = {}) {
  return useQuery<DemoEmailsResponse, ApiError>({
    queryKey: [
      'demoEmails',
      options.recipientEmail ?? null,
      options.kind ?? null,
      options.limit ?? 50,
    ],
    queryFn: () => getDemoEmails(api, options),
    enabled,
  });
}
