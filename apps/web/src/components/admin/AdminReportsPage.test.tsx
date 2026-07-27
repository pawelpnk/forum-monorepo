import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiError, AdminContentReport } from '@forum/shared';
import { AdminReportsPage } from './AdminReportsPage';
import { useAuth } from '../../ui/auth/useAuth';
import { useAdminReports } from '../../hooks/queries/reports/useAdminReports';
import { useDeleteAdminReportable } from '../../hooks/queries/reports/useDeleteAdminReportable';
import { useReviewAdminReport } from '../../hooks/queries/reports/useReviewAdminReport';
import { adminContentReport } from '../../hooks/queries/reports/reportHookTestFixtures';

type UseAuthReturn = ReturnType<typeof useAuth>;
type UseAdminReportsReturn = ReturnType<typeof useAdminReports>;
type UseReviewAdminReportReturn = ReturnType<typeof useReviewAdminReport>;
type UseDeleteAdminReportableReturn = ReturnType<
  typeof useDeleteAdminReportable
>;

const reviewMutateAsyncMock = vi.fn();
const deleteMutateAsyncMock = vi.fn();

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

vi.mock('../../ui/auth/useAuth', () => ({
  useAuth: vi.fn(),
}));

vi.mock('../../ui/auth/AuthenticatedOnly', () => ({
  AuthenticatedOnly: ({ children }: { children: ReactNode }) => children,
}));

vi.mock('../../hooks/queries/reports/useAdminReports', () => ({
  useAdminReports: vi.fn(),
}));

vi.mock('../../hooks/queries/reports/useReviewAdminReport', () => ({
  useReviewAdminReport: vi.fn(),
}));

vi.mock('../../hooks/queries/reports/useDeleteAdminReportable', () => ({
  useDeleteAdminReportable: vi.fn(),
}));

function createUseAuthMock(overrides: Partial<UseAuthReturn> = {}) {
  return {
    user: {
      id: 1,
      email: 'admin@example.com',
      username: 'admin',
      role: 'admin',
    },
    status: 'authenticated',
    setSession: vi.fn(),
    setUser: vi.fn(),
    setStatus: vi.fn(),
    clearSession: vi.fn(),
    ...overrides,
  } as UseAuthReturn;
}

function createReportsQueryMock(
  reports: AdminContentReport[],
  overrides: Partial<UseAdminReportsReturn> = {},
) {
  return {
    data: { reports },
    error: null,
    isLoading: false,
    ...overrides,
  } as UseAdminReportsReturn;
}

function createMutationMock<T>(
  mutateAsync: ReturnType<typeof vi.fn>,
  overrides: Partial<T> = {},
): T {
  return {
    mutate: vi.fn(),
    mutateAsync,
    reset: vi.fn(),
    data: undefined,
    error: null,
    variables: undefined,
    isError: false,
    isIdle: true,
    isPaused: false,
    isPending: false,
    isSuccess: false,
    status: 'idle',
    failureCount: 0,
    failureReason: null,
    submittedAt: 0,
    context: undefined,
    ...overrides,
  } as T;
}

describe('AdminReportsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useAuth).mockReturnValue(createUseAuthMock());
    vi.mocked(useAdminReports).mockReturnValue(
      createReportsQueryMock([adminContentReport]),
    );
    vi.mocked(useReviewAdminReport).mockReturnValue(
      createMutationMock<UseReviewAdminReportReturn>(reviewMutateAsyncMock),
    );
    vi.mocked(useDeleteAdminReportable).mockReturnValue(
      createMutationMock<UseDeleteAdminReportableReturn>(deleteMutateAsyncMock),
    );
  });

  it('blocks non-admin users', () => {
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        user: {
          id: 2,
          email: 'member@example.com',
          username: 'member',
          role: 'member',
        },
      }),
    );

    render(<AdminReportsPage />);

    expect(screen.getByText('Admin access required')).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: 'Content reports' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(
        'Review user-submitted reports and moderate reported content.',
      ),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Reviewed' }),
    ).not.toBeInTheDocument();
    expect(useAdminReports).toHaveBeenCalledWith('pending', false);
  });

  it('renders loading, error, and empty states', () => {
    const error: ApiError = {
      error: {
        code: 'server_error',
        message: 'Reports unavailable',
        details: {},
      },
    };

    vi.mocked(useAdminReports).mockReturnValue(
      createReportsQueryMock([], { error, isLoading: true }),
    );

    const { rerender } = render(<AdminReportsPage />);

    expect(screen.getByText('Loading reports...')).toBeInTheDocument();
    expect(screen.getByText('Reports unavailable')).toBeInTheDocument();

    vi.mocked(useAdminReports).mockReturnValue(createReportsQueryMock([]));
    rerender(<AdminReportsPage />);

    expect(screen.getByText('No reports found')).toBeInTheDocument();
  });

  it('renders report details and actions', () => {
    render(<AdminReportsPage />);

    expect(screen.getByText('Content reports')).toBeInTheDocument();
    expect(screen.getByText('Reported body')).toBeInTheDocument();
    expect(screen.getByText('Reason: Spam')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'View reported content' }),
    ).toHaveAttribute('href', '/topics/1/posts?page=1#post-7');
    expect(
      screen.getByRole('link', { name: 'Author restrictions' }),
    ).toHaveAttribute('href', '/admin/users/3');
  });

  it('changes report status filter', async () => {
    const user = userEvent.setup();

    render(<AdminReportsPage />);

    await user.click(screen.getByRole('button', { name: 'Reviewed' }));

    expect(useAdminReports).toHaveBeenLastCalledWith('reviewed', true);
  });

  it('reviews a pending report', async () => {
    const user = userEvent.setup();

    render(<AdminReportsPage />);

    await user.click(screen.getByRole('button', { name: 'Mark reviewed' }));

    expect(reviewMutateAsyncMock).toHaveBeenCalledWith({
      reportId: 11,
      resolutionNote: 'Dismissed from admin reports',
    });
  });

  it('deletes reported content and shows next actions', async () => {
    const user = userEvent.setup();
    deleteMutateAsyncMock.mockResolvedValue({
      report: {
        ...adminContentReport,
        reportable: { ...adminContentReport.reportable, deleted: true },
      },
    });

    render(<AdminReportsPage />);

    await user.click(screen.getByRole('button', { name: 'Delete content' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.click(
      screen.getAllByRole('button', { name: 'Delete content' })[0],
    );

    expect(deleteMutateAsyncMock).toHaveBeenCalledWith({
      reportId: 11,
      resolutionNote: 'Content deleted',
    });
    expect(screen.getByText('Content deleted')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Go to author restrictions' }),
    ).toHaveAttribute('href', '/admin/users/3');
  });
});
