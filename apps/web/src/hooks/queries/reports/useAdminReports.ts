import {
  getAdminReports,
  type ApiError,
  type ReportsResponse,
} from '@forum/shared';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../../app/api';
import type { AdminReportStatusFilter } from '../../../utils/admin/reportFilters';

export type AdminReportsStatusFilter = AdminReportStatusFilter;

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
