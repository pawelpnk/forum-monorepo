import {
  getAdminReports,
  type ApiError,
  type ContentReportStatus,
  type ReportsResponse,
} from '@forum/shared';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../../app/api';

export type AdminReportsStatusFilter = ContentReportStatus | 'all';

export function useAdminReports(
  status: AdminReportsStatusFilter = 'pending',
  enabled = true,
) {
  return useQuery<ReportsResponse, ApiError>({
    queryKey: ['admin', 'reports', status],
    queryFn: () => getAdminReports(api, status),
    enabled,
  });
}
