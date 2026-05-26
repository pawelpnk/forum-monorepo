import { Link } from '@tanstack/react-router';
import type { AdminContentReport } from '@forum/shared';
import {
  type AdminReportsStatusFilter,
  useAdminReports,
} from '../../hooks/queries/reports/useAdminReports';
import { useDeleteAdminReportable } from '../../hooks/queries/reports/useDeleteAdminReportable';
import { useReviewAdminReport } from '../../hooks/queries/reports/useReviewAdminReport';
import { useAuth } from '../../ui/auth/useAuth';
import { AuthenticatedOnly } from '../../ui/auth/AuthenticatedOnly';
import { EmptyState } from '../../ui/feedback/EmptyState';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { Button } from '../../ui/primitives/button/Button';
import { Card } from '../../ui/primitives/card/Card';
import { useState } from 'react';

const pageClass = 'space-y-6';
const headerClass = 'space-y-2';
const titleClass =
  'text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50';
const subtitleClass = 'text-sm text-zinc-600 dark:text-zinc-400';
const filtersClass = 'flex flex-wrap items-center gap-2';
const listClass = 'space-y-4';
const cardClass = 'space-y-4 p-5';
const loadingClass = 'p-6 text-sm text-zinc-500 dark:text-zinc-400';
const badgeClass =
  'inline-flex rounded-full bg-zinc-100 px-2 py-1 text-xs font-medium text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300';
const pendingBadgeClass =
  'inline-flex rounded-full bg-amber-100 px-2 py-1 text-xs font-medium text-amber-800 dark:bg-amber-950/50 dark:text-amber-300';
const metaClass = 'text-sm text-zinc-600 dark:text-zinc-400';
const contentClass =
  'rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-sm text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-300';
const actionsClass = 'flex flex-wrap items-center gap-2';
const linkClass =
  'text-sm font-medium text-sky-700 hover:text-sky-800 dark:text-sky-300 dark:hover:text-sky-200';
const confirmBackdropClass =
  'fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 px-4';
const confirmClass =
  'w-full max-w-md space-y-4 border-rose-200 bg-rose-50 p-4 dark:border-rose-900/70 dark:bg-rose-950/30';
const deletedActionsClass = 'flex flex-wrap items-center gap-3';

const filters: Array<{ label: string; value: AdminReportsStatusFilter }> = [
  { label: 'Pending', value: 'pending' },
  { label: 'Reviewed', value: 'reviewed' },
  { label: 'All', value: 'all' },
];

function reportTypeLabel(report: AdminContentReport) {
  if (report.reportable.type === 'Post') return 'Forum post';
  if (report.reportable.type === 'LoungePost') return 'Lounge post';

  return 'Lounge reply';
}

export function AdminReportsPage() {
  const { user, status } = useAuth();
  const [filter, setFilter] = useState<AdminReportsStatusFilter>('pending');
  const [deleteTarget, setDeleteTarget] = useState<AdminContentReport | null>(
    null,
  );
  const [deletedReport, setDeletedReport] = useState<AdminContentReport | null>(
    null,
  );
  const isAdmin = status === 'authenticated' && user?.role === 'admin';
  const reports = useAdminReports(filter, isAdmin);
  const reviewReport = useReviewAdminReport();
  const deleteReportable = useDeleteAdminReportable();
  const error = reports.error ?? reviewReport.error ?? deleteReportable.error;

  async function review(report: AdminContentReport) {
    await reviewReport.mutateAsync({
      reportId: report.id,
      resolutionNote: 'Dismissed from admin reports',
    });
  }

  async function deleteContent() {
    if (!deleteTarget) return;

    const result = await deleteReportable.mutateAsync({
      reportId: deleteTarget.id,
      resolutionNote: 'Content deleted',
    });
    setDeletedReport(result.report);
    setDeleteTarget(null);
  }

  return (
    <AuthenticatedOnly>
      <section className={pageClass}>
        <div className={headerClass}>
          <h1 className={titleClass}>Content reports</h1>
          <p className={subtitleClass}>
            Review user-submitted reports and moderate reported content.
          </p>
        </div>

        {!isAdmin && (
          <EmptyState
            title="Admin access required"
            description="Only admins can review content reports."
          />
        )}

        {isAdmin && (
          <>
            <div className={filtersClass}>
              {filters.map((item) => (
                <Button
                  key={item.value}
                  variant={filter === item.value ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => setFilter(item.value)}
                >
                  {item.label}
                </Button>
              ))}
            </div>

            {error && <ErrorState error={error} />}

            {reports.isLoading && (
              <Card>
                <div className={loadingClass}>Loading reports...</div>
              </Card>
            )}

            {!reports.isLoading && reports.data?.reports.length === 0 && (
              <EmptyState title="No reports found" />
            )}

            {deletedReport && (
              <Card className={cardClass}>
                <span className={badgeClass}>Content deleted</span>
                <p className={metaClass}>
                  The report was marked reviewed. Choose what to do next.
                </p>
                <div className={deletedActionsClass}>
                  <Button
                    variant="secondary"
                    onClick={() => setDeletedReport(null)}
                  >
                    Back to reports
                  </Button>
                  {deletedReport.reportable.author && (
                    <Link
                      to="/admin/users/$userId"
                      params={{
                        userId: String(deletedReport.reportable.author.id),
                      }}
                      className={linkClass}
                    >
                      Go to author restrictions
                    </Link>
                  )}
                </div>
              </Card>
            )}

            {deleteTarget && (
              <div className={confirmBackdropClass} role="presentation">
                <Card aria-modal="true" className={confirmClass} role="dialog">
                  <p className={metaClass}>
                    Delete this reported content and mark the report reviewed?
                  </p>
                  <div className={actionsClass}>
                    <Button
                      onClick={deleteContent}
                      disabled={deleteReportable.isPending}
                    >
                      {deleteReportable.isPending
                        ? 'Deleting...'
                        : 'Delete content'}
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() => setDeleteTarget(null)}
                    >
                      Cancel
                    </Button>
                  </div>
                </Card>
              </div>
            )}

            {reports.data && reports.data.reports.length > 0 && (
              <ul className={listClass}>
                {reports.data.reports.map((report) => (
                  <li key={report.id}>
                    <Card className={cardClass}>
                      <div className={actionsClass}>
                        <span
                          className={
                            report.status === 'pending'
                              ? pendingBadgeClass
                              : badgeClass
                          }
                        >
                          {report.status}
                        </span>
                        <span className={metaClass}>
                          {reportTypeLabel(report)}
                        </span>
                      </div>

                      <div className={metaClass}>
                        Reported by {report.reporter.username}; author{' '}
                        {report.reportable.author?.username ?? 'deleted user'}
                      </div>

                      <div className={contentClass}>
                        {report.reportable.excerpt}
                      </div>

                      <div className={metaClass}>
                        Reason: {report.reason || 'No reason provided'}
                      </div>

                      <div className={actionsClass}>
                        {report.reportable.url && (
                          <a className={linkClass} href={report.reportable.url}>
                            View reported content
                          </a>
                        )}
                        {report.status === 'pending' && (
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => review(report)}
                            disabled={reviewReport.isPending}
                          >
                            Mark reviewed
                          </Button>
                        )}
                        {report.status === 'pending' &&
                          !report.reportable.deleted && (
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => setDeleteTarget(report)}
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
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </section>
    </AuthenticatedOnly>
  );
}
