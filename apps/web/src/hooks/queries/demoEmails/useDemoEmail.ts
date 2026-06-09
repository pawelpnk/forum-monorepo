import {
  getDemoEmail,
  type ApiError,
  type DemoEmailResponse,
} from '@forum/shared';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../../app/api';

export function useDemoEmail(demoEmailId: number | null) {
  return useQuery<DemoEmailResponse, ApiError>({
    queryKey: ['demoEmail', demoEmailId],
    queryFn: () => getDemoEmail(api, demoEmailId ?? 0),
    enabled: demoEmailId !== null,
  });
}
