import type { AdminContentReport } from '@forum/shared';
import { AdminReportCard } from './AdminReportCard';

type Props = {
  reports: AdminContentReport[];
  onReview: (report: AdminContentReport) => void;
  onDelete: (report: AdminContentReport) => void;
  reviewPending: boolean;
};

const listClass = 'space-y-4';

export function AdminReportsList({
  reports,
  onReview,
  onDelete,
  reviewPending,
}: Props) {
  return (
    <ul className={listClass}>
      {reports.map((report) => (
        <li key={report.id}>
          <AdminReportCard
            report={report}
            onReview={onReview}
            onDelete={onDelete}
            reviewPending={reviewPending}
          />
        </li>
      ))}
    </ul>
  );
}
