import type { AdminContentReport } from '@forum/shared';
import { useAdminReports } from '../../hooks/queries/reports/useAdminReports';
import { useDeleteAdminReportable } from '../../hooks/queries/reports/useDeleteAdminReportable';
import { useReviewAdminReport } from '../../hooks/queries/reports/useReviewAdminReport';
import { useAuth } from '../../ui/auth/useAuth';
import { AuthenticatedOnly } from '../../ui/auth/AuthenticatedOnly';
import { EmptyState } from '../../ui/feedback/EmptyState';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { Card } from '../../ui/primitives/card/Card';
import { useState } from 'react';
import type { AdminReportStatusFilter } from '../../utils/admin/reportFilters';
import { AdminReportDeletedActions } from './AdminReportDeletedActions';
import { AdminReportDeleteDialog } from './AdminReportDeleteDialog';
import { AdminReportsFilters } from './AdminReportsFilters';
import { AdminReportsList } from './AdminReportsList';

const pageClass = 'space-y-6';
const headerClass = 'space-y-2';
const titleClass =
  'text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50';
const subtitleClass = 'text-sm text-zinc-600 dark:text-zinc-400';
const loadingClass = 'p-6 text-sm text-zinc-500 dark:text-zinc-400';

export function AdminReportsPage() {
  const { user, status } = useAuth();
  const [filter, setFilter] = useState<AdminReportStatusFilter>('pending');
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
            <AdminReportsFilters filter={filter} onFilterChange={setFilter} />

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
              <AdminReportDeletedActions
                report={deletedReport}
                onBackToReports={() => setDeletedReport(null)}
              />
            )}

            {deleteTarget && (
              <AdminReportDeleteDialog
                isPending={deleteReportable.isPending}
                onConfirm={deleteContent}
                onCancel={() => setDeleteTarget(null)}
              />
            )}

            {reports.data && reports.data.reports.length > 0 && (
              <AdminReportsList
                reports={reports.data.reports}
                onReview={review}
                onDelete={setDeleteTarget}
                reviewPending={reviewReport.isPending}
              />
            )}
          </>
        )}
      </section>
    </AuthenticatedOnly>
  );
}
