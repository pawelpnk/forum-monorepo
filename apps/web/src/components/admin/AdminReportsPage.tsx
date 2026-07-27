import type { AdminContentReport } from '@forum/shared';
import { useAdminReports } from '../../hooks/queries/reports/useAdminReports';
import { useDeleteAdminReportable } from '../../hooks/queries/reports/useDeleteAdminReportable';
import { useReviewAdminReport } from '../../hooks/queries/reports/useReviewAdminReport';
import { useAuthAccess } from '../../ui/auth/useAuthAccess';
import { AuthenticatedOnly } from '../../ui/auth/AuthenticatedOnly';
import { AdminOnly } from '../../ui/auth/AdminOnly';
import { EmptyState } from '../../ui/feedback/EmptyState';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { Card } from '../../ui/primitives/card/Card';
import { useState } from 'react';
import type { AdminReportStatusFilter } from '../../utils/admin/reportFilters';
import { AdminReportDeletedActions } from './AdminReportDeletedActions';
import { AdminReportDeleteDialog } from './AdminReportDeleteDialog';
import { AdminReportsFilters } from './AdminReportsFilters';
import { AdminReportsList } from './AdminReportsList';
import {
  pageClass,
  headerClass,
  titleClass,
  subtitleClass,
  loadingClass,
} from '../../styles/admin/AdminReportsPage';

const DISMISSED_RESOLUTION_NOTE = 'Dismissed from admin reports';
const CONTENT_DELETED_RESOLUTION_NOTE = 'Content deleted';
const ADMIN_REPORTS_ONLY_DESCRIPTION =
  'Only admins can review content reports.';
const CONTENT_REPORTS_TITLE = 'Content reports';
const CONTENT_REPORTS_SUBTITLE =
  'Review user-submitted reports and moderate reported content.';
const LOADING_REPORTS_LABEL = 'Loading reports...';
const NO_REPORTS_FOUND_TITLE = 'No reports found';

export function AdminReportsPage() {
  const { isAdmin } = useAuthAccess();
  const [filter, setFilter] = useState<AdminReportStatusFilter>('pending');
  const [deleteTarget, setDeleteTarget] = useState<AdminContentReport | null>(
    null,
  );
  const [deletedReport, setDeletedReport] = useState<AdminContentReport | null>(
    null,
  );
  const reports = useAdminReports(filter, isAdmin);
  const reviewReport = useReviewAdminReport();
  const deleteReportable = useDeleteAdminReportable();
  const error = reports.error ?? reviewReport.error ?? deleteReportable.error;
  const reportItems = reports.data?.reports ?? [];
  const hasReports = reportItems.length > 0;
  const showEmptyReports =
    !reports.isLoading && reports.data !== undefined && !hasReports;

  async function review(report: AdminContentReport) {
    await reviewReport.mutateAsync({
      reportId: report.id,
      resolutionNote: DISMISSED_RESOLUTION_NOTE,
    });
  }

  async function deleteContent() {
    if (!deleteTarget) return;

    const result = await deleteReportable.mutateAsync({
      reportId: deleteTarget.id,
      resolutionNote: CONTENT_DELETED_RESOLUTION_NOTE,
    });
    setDeletedReport(result.report);
    setDeleteTarget(null);
  }

  function clearDeletedReport() {
    setDeletedReport(null);
  }

  function clearDeleteTarget() {
    setDeleteTarget(null);
  }

  return (
    <AuthenticatedOnly>
      <section className={pageClass}>
        <AdminOnly description={ADMIN_REPORTS_ONLY_DESCRIPTION}>
          <div className={headerClass}>
            <h1 className={titleClass}>{CONTENT_REPORTS_TITLE}</h1>
            <p className={subtitleClass}>{CONTENT_REPORTS_SUBTITLE}</p>
          </div>

          <AdminReportsFilters filter={filter} onFilterChange={setFilter} />

          {error && <ErrorState error={error} />}

          {reports.isLoading && (
            <Card>
              <div className={loadingClass}>{LOADING_REPORTS_LABEL}</div>
            </Card>
          )}

          {showEmptyReports && <EmptyState title={NO_REPORTS_FOUND_TITLE} />}

          {deletedReport && (
            <AdminReportDeletedActions
              report={deletedReport}
              onBackToReports={clearDeletedReport}
            />
          )}

          {deleteTarget && (
            <AdminReportDeleteDialog
              isPending={deleteReportable.isPending}
              onConfirm={deleteContent}
              onCancel={clearDeleteTarget}
            />
          )}

          {hasReports && (
            <AdminReportsList
              reports={reportItems}
              onReview={review}
              onDelete={setDeleteTarget}
              reviewPending={reviewReport.isPending}
            />
          )}
        </AdminOnly>
      </section>
    </AuthenticatedOnly>
  );
}
