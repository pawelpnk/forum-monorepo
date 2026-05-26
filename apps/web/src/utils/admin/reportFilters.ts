import type { ContentReportStatus } from '@forum/shared';

export type AdminReportStatusFilter = ContentReportStatus | 'all';

export const adminReportStatusFilters: Array<{
  label: string;
  value: AdminReportStatusFilter;
}> = [
  { label: 'Pending', value: 'pending' },
  { label: 'Reviewed', value: 'reviewed' },
  { label: 'All', value: 'all' },
];
