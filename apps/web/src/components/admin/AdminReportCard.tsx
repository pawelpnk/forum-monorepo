import { Link } from '@tanstack/react-router';
import type { AdminContentReport } from '@forum/shared';
import { Button } from '../../ui/primitives/button/Button';
import { Card } from '../../ui/primitives/card/Card';
import { reportTypeLabel } from '../../utils/admin/reportTypeLabel';
import {
  cardClass,
  badgeClass,
  pendingBadgeClass,
  keptBadgeClass,
  deletedBadgeClass,
  metaClass,
  contentClass,
  actionsClass,
  linkClass,
} from '../../styles/admin/AdminReportCard';

type Props = {
  report: AdminContentReport;
  onReview: (report: AdminContentReport) => void;
  onDelete: (report: AdminContentReport) => void;
  reviewPending: boolean;
};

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
