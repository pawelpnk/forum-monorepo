import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { adminContentReport } from '../../hooks/queries/reports/reportHookTestFixtures';
import { AdminReportsList } from './AdminReportsList';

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

describe('AdminReportsList', () => {
  it('renders report cards', () => {
    render(
      <AdminReportsList
        reports={[adminContentReport]}
        onReview={vi.fn()}
        onDelete={vi.fn()}
        reviewPending={false}
      />,
    );

    expect(screen.getByText('Reported body')).toBeInTheDocument();
    expect(screen.getByText('Forum post')).toBeInTheDocument();
  });
});
