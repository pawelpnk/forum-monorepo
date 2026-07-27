import {
  markDemoEmailRead,
  type ApiError,
  type DemoEmailResponse,
  type DemoEmailsResponse,
} from '@forum/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';

export function useMarkDemoEmailRead() {
  const queryClient = useQueryClient();

  return useMutation<DemoEmailResponse, ApiError, number>({
    mutationFn: (demoEmailId: number) => markDemoEmailRead(api, demoEmailId),
    onSuccess: (data) => {
      queryClient.setQueryData(['demoEmail', data.demo_email.id], data);

      queryClient.setQueriesData(
        { queryKey: ['demoEmails'] },
        (current: DemoEmailsResponse | undefined) => {
          if (!current) return current;

          return {
            ...current,
            demo_emails: current.demo_emails.map((email) =>
              email.id === data.demo_email.id ? data.demo_email : email,
            ),
          };
        },
      );
    },
  });
}
