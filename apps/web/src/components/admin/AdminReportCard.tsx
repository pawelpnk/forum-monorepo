import { Link } from '@tanstack/react-router';
import type { AdminContentReport } from '@forum/shared';
import { Button } from '../../ui/primitives/button/Button';
import { Card } from '../../ui/primitives/card/Card';
import { reportTypeLabel } from '../../utils/admin/reportTypeLabel';

type Props = {
  report: AdminContentReport;
  onReview: (report: AdminContentReport) => void;
  onDelete: (report: AdminContentReport) => void;
  reviewPending: boolean;
};

const cardClass = 'space-y-4 p-5';

const badgeClass =
  'inline-flex rounded-full bg-zinc-100 px-2 py-1 text-xs font-medium text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300';

const pendingBadgeClass =
  'inline-flex rounded-full bg-amber-100 px-2 py-1 text-xs font-medium text-amber-800 dark:bg-amber-950/50 dark:text-amber-300';

const keptBadgeClass =
  'inline-flex rounded-full bg-emerald-100 px-2 py-1 text-xs font-medium text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300';

const deletedBadgeClass =
  'inline-flex rounded-full bg-rose-100 px-2 py-1 text-xs font-medium text-rose-800 dark:bg-rose-950/50 dark:text-rose-300';

const metaClass = 'text-sm text-zinc-600 dark:text-zinc-400';

const contentClass =
  'rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-sm text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-300';

const actionsClass = 'flex flex-wrap items-center gap-2';

const linkClass =
  'text-sm font-medium text-sky-700 hover:text-sky-800 dark:text-sky-300 dark:hover:text-sky-200';

const reportTimestampFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
  hour12: false,
});

function formatReportTimestamp(value: string) {
  return reportTimestampFormatter.format(new Date(value));
}

export function AdminReportCard({
  report,
  onReview,
  onDelete,
  reviewPending,
}: Props) {
  const statusBadgeClass =
    report.status === 'pending' ? pendingBadgeClass : badgeClass;
  const authorName = report.reportable.author?.username ?? 'unknown author';
  const reasonText = report.reason || 'No reason provided';
  const showPendingActions = report.status === 'pending';
  const showDeleteAction = showPendingActions && !report.reportable.deleted;
  const reviewedAt = report.status === 'reviewed' ? report.reviewed_at : null;
  const contentStatusBadge =
    report.status === 'reviewed' ? (
      <span
        className={
          report.reportable.deleted ? deletedBadgeClass : keptBadgeClass
        }
      >
        {report.reportable.deleted ? 'Content deleted' : 'Content kept'}
      </span>
    ) : null;

  return (
    <Card className={cardClass}>
      <div className={actionsClass}>
        <span className={statusBadgeClass}>{report.status}</span>
        {contentStatusBadge}
        <span className={metaClass}>{reportTypeLabel(report)}</span>
      </div>

      <div className="space-y-1">
        <div className={metaClass}>
          Reported by {report.reporter.username}; author {authorName}
        </div>
        <div className={`${metaClass} flex flex-wrap gap-x-3 gap-y-1`}>
          <time dateTime={report.created_at}>
            Reported: {formatReportTimestamp(report.created_at)}
          </time>
          {reviewedAt && (
            <time dateTime={reviewedAt}>
              Reviewed: {formatReportTimestamp(reviewedAt)}
            </time>
          )}
        </div>
      </div>

      <div className={contentClass}>{report.reportable.excerpt}</div>

      <div className={metaClass}>Reason: {reasonText}</div>

      <div className={actionsClass}>
        {report.reportable.url && (
          <a className={linkClass} href={report.reportable.url}>
            View reported content
          </a>
        )}

        {showPendingActions && (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onReview(report)}
            disabled={reviewPending}
          >
            Mark reviewed
          </Button>
        )}

        {showDeleteAction && (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onDelete(report)}
          >
            Delete content
          </Button>
        )}

        {report.reportable.author && (
          <Link
            to="/admin/users/$userId"
            params={{
              userId: String(report.reportable.author.id),
            }}
            className={linkClass}
          >
            Author restrictions
          </Link>
        )}
      </div>
    </Card>
  );
}
