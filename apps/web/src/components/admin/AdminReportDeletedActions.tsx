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

const CONTENT_DELETED_LABEL = 'Content deleted';
const REPORT_REVIEWED_NEXT_STEP_TEXT =
  'The report was marked reviewed. Choose what to do next.';
const BACK_TO_REPORTS_LABEL = 'Back to reports';
const AUTHOR_RESTRICTIONS_LABEL = 'Go to author restrictions';

export function AdminReportDeletedActions({ report, onBackToReports }: Props) {
  return (
    <Card className={cardClass}>
      <span className={badgeClass}>{CONTENT_DELETED_LABEL}</span>
      <p className={metaClass}>{REPORT_REVIEWED_NEXT_STEP_TEXT}</p>
      <div className={deletedActionsClass}>
        <Button variant="secondary" onClick={onBackToReports}>
          {BACK_TO_REPORTS_LABEL}
        </Button>
        {report.reportable.author && (
          <Link
            to="/admin/users/$userId"
            params={{
              userId: String(report.reportable.author.id),
            }}
            className={linkClass}
          >
            {AUTHOR_RESTRICTIONS_LABEL}
          </Link>
        )}
      </div>
    </Card>
  );
}
