import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiError } from '@forum/shared';
import { DemoMailboxPage } from './DemoMailboxPage';
import { useDemoEmails } from '../../hooks/queries/demoEmails/useDemoEmails';
import { useDemoEmail } from '../../hooks/queries/demoEmails/useDemoEmail';
import { useMarkDemoEmailRead } from '../../hooks/queries/demoEmails/useMarkDemoEmailRead';
import {
  demoEmail,
  demoEmailResponse,
  demoEmailsResponse,
} from '../../hooks/queries/demoEmails/demoEmailHookTestFixtures';

type UseDemoEmailsReturn = ReturnType<typeof useDemoEmails>;
type UseDemoEmailReturn = ReturnType<typeof useDemoEmail>;
type UseMarkDemoEmailReadReturn = ReturnType<typeof useMarkDemoEmailRead>;

const markReadMutateAsyncMock = vi.fn();

vi.mock('../../ui/auth/AuthenticatedOnly', () => ({
  AuthenticatedOnly: ({ children }: { children: ReactNode }) => children,
}));

vi.mock('../../hooks/queries/demoEmails/useDemoEmails', () => ({
  useDemoEmails: vi.fn(),
}));

vi.mock('../../hooks/queries/demoEmails/useDemoEmail', () => ({
  useDemoEmail: vi.fn(),
}));

vi.mock('../../hooks/queries/demoEmails/useMarkDemoEmailRead', () => ({
  useMarkDemoEmailRead: vi.fn(),
}));

function createDemoEmailsQueryMock(
  overrides: Partial<UseDemoEmailsReturn> = {},
) {
  return {
    data: demoEmailsResponse,
    error: null,
    isLoading: false,
    ...overrides,
  } as UseDemoEmailsReturn;
}

function createDemoEmailQueryMock(overrides: Partial<UseDemoEmailReturn> = {}) {
  return {
    data: undefined,
    error: null,
    isLoading: false,
    ...overrides,
  } as UseDemoEmailReturn;
}

function createMarkReadMutationMock(
  overrides: Partial<UseMarkDemoEmailReadReturn> = {},
) {
  return {
    mutate: vi.fn(),
    mutateAsync: markReadMutateAsyncMock,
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
  } as UseMarkDemoEmailReadReturn;
}

describe('DemoMailboxPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    markReadMutateAsyncMock.mockResolvedValue(demoEmailResponse);
    vi.mocked(useDemoEmails).mockReturnValue(createDemoEmailsQueryMock());
    vi.mocked(useDemoEmail).mockReturnValue(createDemoEmailQueryMock());
    vi.mocked(useMarkDemoEmailRead).mockReturnValue(
      createMarkReadMutationMock(),
    );
  });

  it('renders empty state', () => {
    vi.mocked(useDemoEmails).mockReturnValue(
      createDemoEmailsQueryMock({ data: { demo_emails: [] } }),
    );

    render(<DemoMailboxPage />);

    expect(screen.getByText('No demo emails yet')).toBeInTheDocument();
  });

  it('renders mailbox list', () => {
    render(<DemoMailboxPage />);

    expect(screen.getByText('Demo mailbox')).toBeInTheDocument();
    expect(
      screen.getByText(
        'Password reset emails are intentionally unavailable in demo mailbox mode for security reasons.',
      ),
    ).toBeInTheDocument();
    expect(screen.getByText('Forum email delivery test')).toBeInTheDocument();
    expect(screen.getByText(/member@example.com/)).toBeInTheDocument();
    expect(screen.getByText('Unread')).toBeInTheDocument();
  });

  it('opens email detail and marks unread email as read', async () => {
    const user = userEvent.setup();

    vi.mocked(useDemoEmail).mockReturnValue(
      createDemoEmailQueryMock({ data: demoEmailResponse }),
    );

    render(<DemoMailboxPage />);

    await user.click(
      screen.getByRole('button', { name: /Forum email delivery test/ }),
    );

    expect(markReadMutateAsyncMock).toHaveBeenCalledWith(demoEmail.id);
    expect(screen.getByText('To: member@example.com')).toBeInTheDocument();
    expect(screen.getByText('Application: Forum')).toBeInTheDocument();
    expect(screen.getByText('<p>Application: Forum</p>')).toBeInTheDocument();
  });

  it('renders package download URLs as wrapped download links', async () => {
    const user = userEvent.setup();
    const downloadUrl =
      'http://localhost:3000/file_packages/a-very-long-public-download-token-that-should-not-stretch-the-mailbox/download';

    vi.mocked(useDemoEmail).mockReturnValue(
      createDemoEmailQueryMock({
        data: {
          demo_email: {
            ...demoEmail,
            body_text: `Package: Launch files\nPassword: secret\nDownload: ${downloadUrl}`,
          },
        },
      }),
    );

    render(<DemoMailboxPage />);

    await user.click(
      screen.getByRole('button', { name: /Forum email delivery test/ }),
    );

    expect(screen.getByText('Package: Launch files')).toBeInTheDocument();
    expect(screen.getByText('Password: secret')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Download package' }),
    ).toHaveAttribute('href', downloadUrl);
    expect(screen.queryByText(downloadUrl)).not.toBeInTheDocument();
  });

  it('renders API error state', () => {
    const error: ApiError = {
      error: {
        code: 'server_error',
        message: 'Mailbox unavailable',
        details: {},
      },
    };

    vi.mocked(useDemoEmails).mockReturnValue(
      createDemoEmailsQueryMock({ error }),
    );

    render(<DemoMailboxPage />);

    expect(screen.getByText('Mailbox unavailable')).toBeInTheDocument();
  });
});
