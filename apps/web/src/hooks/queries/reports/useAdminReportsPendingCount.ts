import {
  getAdminReportsPendingCount,
  type AdminReportsPendingCountResponse,
  type ApiError,
} from '@forum/shared';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../../app/api';

export function useAdminReportsPendingCount(enabled = true) {
  return useQuery<AdminReportsPendingCountResponse, ApiError>({
    queryKey: ['admin', 'reports', 'pending-count'],
    queryFn: () => getAdminReportsPendingCount(api),
    enabled,
  });
}
