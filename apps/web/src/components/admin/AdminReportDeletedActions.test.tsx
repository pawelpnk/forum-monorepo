import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { adminContentReport } from '../../hooks/queries/reports/reportHookTestFixtures';
import { AdminReportDeletedActions } from './AdminReportDeletedActions';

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

describe('AdminReportDeletedActions', () => {
  it('renders content deleted message', () => {
    render(
      <AdminReportDeletedActions
        report={adminContentReport}
        onBackToReports={vi.fn()}
      />,
    );

    expect(screen.getByText('Content deleted')).toBeInTheDocument();
    expect(
      screen.getByText(
        'The report was marked reviewed. Choose what to do next.',
      ),
    ).toBeInTheDocument();
  });

  it('calls onBackToReports', async () => {
    const user = userEvent.setup();
    const onBackToReports = vi.fn();

    render(
      <AdminReportDeletedActions
        report={adminContentReport}
        onBackToReports={onBackToReports}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Back to reports' }));

    expect(onBackToReports).toHaveBeenCalledOnce();
  });

  it('renders author restrictions link when author exists', () => {
    render(
      <AdminReportDeletedActions
        report={adminContentReport}
        onBackToReports={vi.fn()}
      />,
    );

    expect(
      screen.getByRole('link', { name: 'Go to author restrictions' }),
    ).toHaveAttribute('href', '/admin/users/3');
  });

  it('hides author restrictions link when author is missing', () => {
    render(
      <AdminReportDeletedActions
        report={{
          ...adminContentReport,
          reportable: { ...adminContentReport.reportable, author: null },
        }}
        onBackToReports={vi.fn()}
      />,
    );

    expect(
      screen.queryByRole('link', { name: 'Go to author restrictions' }),
    ).not.toBeInTheDocument();
  });
});
