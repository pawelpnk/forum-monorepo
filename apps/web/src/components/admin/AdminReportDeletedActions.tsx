import { Link } from '@tanstack/react-router';
import type { AdminContentReport } from '@forum/shared';
import { Button } from '../../ui/primitives/button/Button';
import { Card } from '../../ui/primitives/card/Card';

type Props = {
  report: AdminContentReport;
  onBackToReports: () => void;
};

const cardClass = 'space-y-4 p-5';

const badgeClass =
  'inline-flex rounded-full bg-zinc-100 px-2 py-1 text-xs font-medium text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300';

const metaClass = 'text-sm text-zinc-600 dark:text-zinc-400';

const deletedActionsClass = 'flex flex-wrap items-center gap-3';

const linkClass =
  'text-sm font-medium text-sky-700 hover:text-sky-800 dark:text-sky-300 dark:hover:text-sky-200';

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
