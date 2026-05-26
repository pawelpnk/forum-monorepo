import type { AdminContentReport } from '@forum/shared';

export function reportTypeLabel(report: AdminContentReport): string {
  if (report.reportable.type === 'Post') return 'Forum post';
  if (report.reportable.type === 'LoungePost') return 'Lounge post';

  return 'Lounge reply';
}
