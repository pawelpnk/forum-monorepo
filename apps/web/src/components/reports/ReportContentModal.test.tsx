import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiError } from '@forum/shared';
import { useCreateReport } from '../../hooks/queries/reports/useCreateReport';
import { ReportContentModal } from './ReportContentModal';

type UseCreateReportReturn = ReturnType<typeof useCreateReport>;

const mutateAsyncMock = vi.fn();
const onCloseMock = vi.fn();

vi.mock('../../hooks/queries/reports/useCreateReport', () => ({
  useCreateReport: vi.fn(),
}));

function createUseCreateReportMock(
  overrides: Partial<UseCreateReportReturn> = {},
): UseCreateReportReturn {
  return {
    mutate: vi.fn(),
    mutateAsync: mutateAsyncMock,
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
  } as UseCreateReportReturn;
}

describe('ReportContentModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useCreateReport).mockReturnValue(createUseCreateReportMock());
  });

  it('renders report form for the reportable type', () => {
    render(
      <ReportContentModal
        reportableType="LoungeReply"
        reportableId={8}
        onClose={onCloseMock}
      />,
    );

    expect(
      screen.getByRole('heading', { name: 'Report lounge reply' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Reason' })).toBeInTheDocument();
  });

  it('submits report and closes after success', async () => {
    const user = userEvent.setup();

    mutateAsyncMock.mockResolvedValue({
      report: {
        id: 1,
        status: 'pending',
        reportable_type: 'Post',
        reportable_id: 7,
        reason: 'Spam',
        created_at: '2026-05-26T12:00:00.000Z',
      },
    });

    render(
      <ReportContentModal
        reportableType="Post"
        reportableId={7}
        onClose={onCloseMock}
      />,
    );

    await user.type(screen.getByRole('textbox', { name: 'Reason' }), 'Spam');
    await user.click(screen.getByRole('button', { name: 'Submit report' }));

    expect(mutateAsyncMock).toHaveBeenCalledWith({
      reportableType: 'Post',
      reportableId: 7,
      reason: 'Spam',
    });
    expect(onCloseMock).toHaveBeenCalledOnce();
  });

  it('calls onClose when cancelled', async () => {
    const user = userEvent.setup();

    render(
      <ReportContentModal
        reportableType="Post"
        reportableId={7}
        onClose={onCloseMock}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(onCloseMock).toHaveBeenCalledOnce();
  });

  it('disables actions while pending', () => {
    vi.mocked(useCreateReport).mockReturnValue(
      createUseCreateReportMock({
        isIdle: false,
        isPending: true,
        status: 'pending',
      }),
    );

    render(
      <ReportContentModal
        reportableType="Post"
        reportableId={7}
        onClose={onCloseMock}
      />,
    );

    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Reporting...' })).toBeDisabled();
  });

  it('renders mutation errors', () => {
    const error: ApiError = {
      error: {
        code: 'validation_error',
        message: 'You have already reported this content',
        details: {},
      },
    };

    vi.mocked(useCreateReport).mockReturnValue(
      createUseCreateReportMock({ error }),
    );

    render(
      <ReportContentModal
        reportableType="Post"
        reportableId={7}
        onClose={onCloseMock}
      />,
    );

    expect(
      screen.getByText('You have already reported this content'),
    ).toBeInTheDocument();
  });
});
