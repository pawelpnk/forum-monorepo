import { Link } from '@tanstack/react-router';
import type { AdminContentReport } from '@forum/shared';
import { Button } from '../../ui/primitives/button/Button';
import { Card } from '../../ui/primitives/card/Card';
import {
  cardClass,
  badgeClass,
  metaClass,
  deletedActionsClass,
  linkClass,
} from '../../styles/admin/AdminReportDeletedActions';

type Props = {
  report: AdminContentReport;
  onBackToReports: () => void;
};

export function AdminReportDeletedActions({ report, onBackToReports }: Props) {
  return (
    <Card className={cardClass}>
      <span className={badgeClass}>Content deleted</span>
      <p className={metaClass}>
        The report was marked reviewed. Choose what to do next.
      </p>
      <div className={deletedActionsClass}>
        <Button variant="secondary" onClick={onBackToReports}>
          Back to reports
        </Button>
        {report.reportable.author && (
          <Link
            to="/admin/users/$userId"
            params={{
              userId: String(report.reportable.author.id),
            }}
            className={linkClass}
          >
            Go to author restrictions
          </Link>
        )}
      </div>
    </Card>
  );
}
