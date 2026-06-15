import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { AdminContentReport } from '@forum/shared';
import { adminContentReport } from '../../hooks/queries/reports/reportHookTestFixtures';
import { AdminReportCard } from './AdminReportCard';

const reportTimestampFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
  hour12: false,
});

vi.mock('@tanstack/react-router', () => ({
  Link: ({
    children,
    to,
    params,
    className,
  }: {
    children: ReactNode;
    to: string;
    params?: Record<string, string>;
    className?: string;
  }) => (
    <a
      href={params?.userId ? `/admin/users/${params.userId}` : to}
      className={className}
    >
      {children}
    </a>
  ),
}));

function renderCard(
  report: AdminContentReport = adminContentReport,
  overrides: Partial<{
    onReview: (report: AdminContentReport) => void;
    onDelete: (report: AdminContentReport) => void;
    reviewPending: boolean;
  }> = {},
) {
  const props = {
    report,
    onReview: vi.fn(),
    onDelete: vi.fn(),
    reviewPending: false,
    ...overrides,
  };

  render(<AdminReportCard {...props} />);

  return props;
}

function formatReportTimestamp(value: string) {
  return reportTimestampFormatter.format(new Date(value));
}

describe('AdminReportCard', () => {
  it('renders pending badge and type label', () => {
    renderCard();

    expect(screen.getByText('pending')).toBeInTheDocument();
    expect(screen.getByText('Forum post')).toBeInTheDocument();
  });

  it('renders reviewed badge', () => {
    renderCard({ ...adminContentReport, status: 'reviewed' });

    expect(screen.getByText('reviewed')).toBeInTheDocument();
  });

  it('renders kept badge for reviewed content that still exists', () => {
    renderCard({ ...adminContentReport, status: 'reviewed' });

    expect(screen.getByText('Content kept')).toBeInTheDocument();
  });

  it('renders deleted badge for reviewed deleted content', () => {
    renderCard({
      ...adminContentReport,
      status: 'reviewed',
      reportable: { ...adminContentReport.reportable, deleted: true },
    });

    expect(screen.getByText('Content deleted')).toBeInTheDocument();
  });

  it('renders reporter and author', () => {
    renderCard();

    expect(
      screen.getByText('Reported by reporter; author author'),
    ).toBeInTheDocument();
  });

  it('renders reported timestamp for pending reports', () => {
    renderCard();

    expect(
      screen.getByText(
        `Reported: ${formatReportTimestamp(adminContentReport.created_at)}`,
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText(/^Reviewed:/)).not.toBeInTheDocument();
  });

  it('renders reported and reviewed timestamps for reviewed kept content', () => {
    const reviewedAt = '2026-05-26T13:02:00.000Z';

    renderCard({
      ...adminContentReport,
      status: 'reviewed',
      reviewed_at: reviewedAt,
    });

    expect(
      screen.getByText(
        `Reported: ${formatReportTimestamp(adminContentReport.created_at)}`,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(`Reviewed: ${formatReportTimestamp(reviewedAt)}`),
    ).toBeInTheDocument();
  });

  it('renders reported and reviewed timestamps for reviewed deleted content', () => {
    const reviewedAt = '2026-05-26T13:02:00.000Z';

    renderCard({
      ...adminContentReport,
      status: 'reviewed',
      reviewed_at: reviewedAt,
      reportable: { ...adminContentReport.reportable, deleted: true },
    });

    expect(
      screen.getByText(
        `Reported: ${formatReportTimestamp(adminContentReport.created_at)}`,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(`Reviewed: ${formatReportTimestamp(reviewedAt)}`),
    ).toBeInTheDocument();
  });

  it('hides reviewed timestamp when reviewed_at is null', () => {
    renderCard({
      ...adminContentReport,
      status: 'reviewed',
      reviewed_at: null,
    });

    expect(screen.queryByText(/^Reviewed:/)).not.toBeInTheDocument();
  });

  it('renders unknown author fallback', () => {
    renderCard({
      ...adminContentReport,
      reportable: { ...adminContentReport.reportable, author: null },
    });

    expect(
      screen.getByText('Reported by reporter; author unknown author'),
    ).toBeInTheDocument();
  });

  it('renders excerpt and reason fallback', () => {
    renderCard({ ...adminContentReport, reason: null });

    expect(screen.getByText('Reported body')).toBeInTheDocument();
    expect(screen.getByText('Reason: No reason provided')).toBeInTheDocument();
  });

  it('renders View reported content when url exists', () => {
    renderCard();

    expect(
      screen.getByRole('link', { name: 'View reported content' }),
    ).toHaveAttribute('href', '/topics/1/posts?page=1#post-7');
  });

  it('calls onReview', async () => {
    const user = userEvent.setup();
    const onReview = vi.fn<(report: AdminContentReport) => void>();

    renderCard(adminContentReport, { onReview });

    await user.click(screen.getByRole('button', { name: 'Mark reviewed' }));

    expect(onReview).toHaveBeenCalledWith(adminContentReport);
  });

  it('calls onDelete', async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn<(report: AdminContentReport) => void>();

    renderCard(adminContentReport, { onDelete });

    await user.click(screen.getByRole('button', { name: 'Delete content' }));

    expect(onDelete).toHaveBeenCalledWith(adminContentReport);
  });

  it('hides delete when reportable is deleted', () => {
    renderCard({
      ...adminContentReport,
      reportable: { ...adminContentReport.reportable, deleted: true },
    });

    expect(
      screen.queryByRole('button', { name: 'Delete content' }),
    ).not.toBeInTheDocument();
  });

  it('hides delete for reviewed kept content', () => {
    renderCard({ ...adminContentReport, status: 'reviewed' });

    expect(
      screen.queryByRole('button', { name: 'Delete content' }),
    ).not.toBeInTheDocument();
  });

  it('renders snapshot content and author for reviewed deleted content', () => {
    renderCard({
      ...adminContentReport,
      status: 'reviewed',
      reportable: {
        ...adminContentReport.reportable,
        excerpt: 'Original reported body',
        url: null,
        deleted: true,
      },
    });

    expect(screen.getByText('Original reported body')).toBeInTheDocument();
    expect(
      screen.getByText('Reported by reporter; author author'),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: 'View reported content' }),
    ).not.toBeInTheDocument();
  });

  it('renders Author restrictions link when author exists', () => {
    renderCard();

    expect(
      screen.getByRole('link', { name: 'Author restrictions' }),
    ).toHaveAttribute('href', '/admin/users/3');
  });
});
