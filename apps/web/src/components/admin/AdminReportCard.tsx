import { Link } from '@tanstack/react-router';
import type { AdminContentReport } from '@forum/shared';
import { Button } from '../../ui/primitives/button/Button';
import { Card } from '../../ui/primitives/card/Card';
import { reportTypeLabel } from '../../utils/admin/reportTypeLabel';
import { formatReportTimestamp } from '../../utils/admin/formatReportTimestamp';
import {
  cardClass,
  badgeClass,
  pendingBadgeClass,
  keptBadgeClass,
  deletedBadgeClass,
  metaClass,
  reportMetaGroupClass,
  timestampMetaClass,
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

const UNKNOWN_AUTHOR_LABEL = 'unknown author';
const NO_REASON_PROVIDED_LABEL = 'No reason provided';
const CONTENT_DELETED_LABEL = 'Content deleted';
const CONTENT_KEPT_LABEL = 'Content kept';
const REPORTED_LABEL = 'Reported';
const REVIEWED_LABEL = 'Reviewed';
const REASON_LABEL = 'Reason';
const VIEW_REPORTED_CONTENT_LABEL = 'View reported content';
const MARK_REVIEWED_LABEL = 'Mark reviewed';
const DELETE_CONTENT_LABEL = 'Delete content';
const AUTHOR_RESTRICTIONS_LABEL = 'Author restrictions';

export function AdminReportCard({
  report,
  onReview,
  onDelete,
  reviewPending,
}: Props) {
  const statusBadgeClass =
    report.status === 'pending' ? pendingBadgeClass : badgeClass;
  const authorName = report.reportable.author?.username ?? UNKNOWN_AUTHOR_LABEL;
  const reasonText = report.reason || NO_REASON_PROVIDED_LABEL;
  const showPendingActions = report.status === 'pending';
  const showDeleteAction = showPendingActions && !report.reportable.deleted;
  const contentStatusLabel = report.reportable.deleted
    ? CONTENT_DELETED_LABEL
    : CONTENT_KEPT_LABEL;
  const reporterAuthorLabel = `Reported by ${report.reporter.username}; author ${authorName}`;
  const reportedAtLabel = `${REPORTED_LABEL}: ${formatReportTimestamp(
    report.created_at,
  )}`;
  const reviewedAt = report.status === 'reviewed' ? report.reviewed_at : null;
  const reviewedTimestamp = reviewedAt
    ? {
        dateTime: reviewedAt,
        label: `${REVIEWED_LABEL}: ${formatReportTimestamp(reviewedAt)}`,
      }
    : null;
  const reasonLabel = `${REASON_LABEL}: ${reasonText}`;
  const contentStatusBadge =
    report.status === 'reviewed' ? (
      <span
        className={
          report.reportable.deleted ? deletedBadgeClass : keptBadgeClass
        }
      >
        {contentStatusLabel}
      </span>
    ) : null;

  function reviewCurrentReport() {
    onReview(report);
  }

  function deleteCurrentReport() {
    onDelete(report);
  }

  return (
    <Card className={cardClass}>
      <div className={actionsClass}>
        <span className={statusBadgeClass}>{report.status}</span>
        {contentStatusBadge}
        <span className={metaClass}>{reportTypeLabel(report)}</span>
      </div>

      <div className={reportMetaGroupClass}>
        <div className={metaClass}>{reporterAuthorLabel}</div>
        <div className={timestampMetaClass}>
          <time dateTime={report.created_at}>{reportedAtLabel}</time>
          {reviewedTimestamp && (
            <time dateTime={reviewedTimestamp.dateTime}>
              {reviewedTimestamp.label}
            </time>
          )}
        </div>
      </div>

      <div className={contentClass}>{report.reportable.excerpt}</div>

      <div className={metaClass}>{reasonLabel}</div>

      <div className={actionsClass}>
        {report.reportable.url && (
          <a className={linkClass} href={report.reportable.url}>
            {VIEW_REPORTED_CONTENT_LABEL}
          </a>
        )}

        {showPendingActions && (
          <Button
            variant="secondary"
            size="sm"
            onClick={reviewCurrentReport}
            disabled={reviewPending}
          >
            {MARK_REVIEWED_LABEL}
          </Button>
        )}

        {showDeleteAction && (
          <Button variant="secondary" size="sm" onClick={deleteCurrentReport}>
            {DELETE_CONTENT_LABEL}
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
            {AUTHOR_RESTRICTIONS_LABEL}
          </Link>
        )}
      </div>
    </Card>
  );
}
