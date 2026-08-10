import type { ReactNode } from 'react';
import type { SignInResponse } from '@forum/shared';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SignInPage } from './SignInPage';
import { useSignIn } from '../../hooks/queries/auth/useSignIn';
import { useVerifyTwoFactor } from '../../hooks/queries/auth/useVerifyTwoFactor';
import { useResendTwoFactor } from '../../hooks/queries/auth/useResendTwoFactor';
import { useTwoFactorDemoEmails } from '../../hooks/queries/auth/useTwoFactorDemoEmails';

type ApiErrorLike = {
  error?: {
    code?: string;
    message?: string;
    details?: unknown;
  };
};

type UseSignInReturn = ReturnType<typeof useSignIn>;
type UseVerifyTwoFactorReturn = ReturnType<typeof useVerifyTwoFactor>;
type UseResendTwoFactorReturn = ReturnType<typeof useResendTwoFactor>;
type UseTwoFactorDemoEmailsReturn = ReturnType<typeof useTwoFactorDemoEmails>;
type SignInMutationOptions = {
  onSuccess: (data: SignInResponse) => void;
};
type VerifyMutationOptions = {
  onSuccess?: () => void;
};

const mutateMock = vi.fn();
const verifyMutateMock = vi.fn();
const resendMutateMock = vi.fn();
const refetchDemoEmailsMock = vi.fn();

vi.mock('../../hooks/queries/auth/useSignIn', () => ({
  useSignIn: vi.fn(),
}));

vi.mock('../../hooks/queries/auth/useVerifyTwoFactor', () => ({
  useVerifyTwoFactor: vi.fn(),
}));

vi.mock('../../hooks/queries/auth/useResendTwoFactor', () => ({
  useResendTwoFactor: vi.fn(),
}));

vi.mock('../../hooks/queries/auth/useTwoFactorDemoEmails', () => ({
  useTwoFactorDemoEmails: vi.fn(),
}));

vi.mock('../../helpers/errors', () => ({
  toUiError: vi.fn((error: ApiErrorLike) => ({
    title: 'Something went wrong',
    message: error.error?.message ?? 'Error',
    code: error.error?.code,
    details: error.error?.details ?? {},
  })),
}));

vi.mock('../../ui/feedback/ErrorState', () => ({
  ErrorState: ({
    error,
  }: {
    error: {
      title?: string;
      message?: string;
      error?: { message?: string };
    };
  }) => (
    <div>
      <h2>{error.title ?? 'Something went wrong'}</h2>
      <p>{error.message ?? error.error?.message ?? 'Error'}</p>
    </div>
  ),
}));

vi.mock('../../ui/auth/GuestOnly', () => ({
  GuestOnly: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

function createUseSignInMock(
  overrides: Partial<UseSignInReturn> = {},
): UseSignInReturn {
  return {
    data: undefined,
    error: null,
    variables: undefined,
    isError: false,
    isIdle: true,
    isPending: false,
    isPaused: false,
    isSuccess: false,
    status: 'idle',
    failureCount: 0,
    failureReason: null,
    submittedAt: 0,
    mutate: mutateMock,
    mutateAsync: vi.fn(),
    reset: vi.fn(),
    context: undefined,
    ...overrides,
  } as UseSignInReturn;
}

function createUseVerifyTwoFactorMock(
  overrides: Partial<UseVerifyTwoFactorReturn> = {},
): UseVerifyTwoFactorReturn {
  return {
    data: undefined,
    error: null,
    variables: undefined,
    isError: false,
    isIdle: true,
    isPending: false,
    isPaused: false,
    isSuccess: false,
    status: 'idle',
    failureCount: 0,
    failureReason: null,
    submittedAt: 0,
    mutate: verifyMutateMock,
    mutateAsync: vi.fn(),
    reset: vi.fn(),
    context: undefined,
    ...overrides,
  } as UseVerifyTwoFactorReturn;
}

function createUseResendTwoFactorMock(
  overrides: Partial<UseResendTwoFactorReturn> = {},
): UseResendTwoFactorReturn {
  return {
    data: undefined,
    error: null,
    variables: undefined,
    isError: false,
    isIdle: true,
    isPending: false,
    isPaused: false,
    isSuccess: false,
    status: 'idle',
    failureCount: 0,
    failureReason: null,
    submittedAt: 0,
    mutate: resendMutateMock,
    mutateAsync: vi.fn(),
    reset: vi.fn(),
    context: undefined,
    ...overrides,
  } as UseResendTwoFactorReturn;
}

function createUseTwoFactorDemoEmailsMock(
  overrides: Partial<UseTwoFactorDemoEmailsReturn> = {},
): UseTwoFactorDemoEmailsReturn {
  return {
    data: undefined,
    error: null,
    variables: undefined,
    isError: false,
    isFetching: false,
    isLoading: false,
    isPending: false,
    isSuccess: false,
    status: 'pending',
    fetchStatus: 'idle',
    refetch: refetchDemoEmailsMock,
    ...overrides,
  } as UseTwoFactorDemoEmailsReturn;
}

describe('SignInPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(useSignIn).mockReturnValue(createUseSignInMock());
    vi.mocked(useVerifyTwoFactor).mockReturnValue(
      createUseVerifyTwoFactorMock(),
    );
    vi.mocked(useResendTwoFactor).mockReturnValue(
      createUseResendTwoFactorMock(),
    );
    vi.mocked(useTwoFactorDemoEmails).mockReturnValue(
      createUseTwoFactorDemoEmailsMock(),
    );
  });

  it('renders sign in form', () => {
    render(<SignInPage />);

    expect(
      screen.getByRole('heading', { name: 'Sign in' }),
    ).toBeInTheDocument();

    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
    expect(
      screen.getByText(/This is a demonstration environment/i),
    ).toBeInTheDocument();

    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument();
  });

  it('does not ask for Terms acceptance on sign in', () => {
    render(<SignInPage />);

    expect(
      screen.queryByLabelText(/I accept the Terms of Use/i),
    ).not.toBeInTheDocument();
  });

  it('does not render a forgot password entrypoint', () => {
    render(<SignInPage />);

    expect(
      screen.queryByRole('link', { name: /forgot password/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: /reset password/i }),
    ).not.toBeInTheDocument();
  });

  it('submits sign in form with email and password', async () => {
    const user = userEvent.setup();

    render(<SignInPage />);

    await user.type(screen.getByLabelText('Email'), 'test@example.com');
    await user.type(screen.getByLabelText('Password'), 'password123');

    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(mutateMock).toHaveBeenCalledWith(
      {
        email: 'test@example.com',
        password: 'password123',
      },
      expect.any(Object),
    );
  });

  it('shows the verification step when sign in requires email 2FA', async () => {
    const user = userEvent.setup();

    mutateMock.mockImplementation(
      (_values: unknown, options: SignInMutationOptions) => {
        options.onSuccess({
          two_factor_required: true,
          challenge_token: 'challenge-token',
          expires_at: '2026-06-06T12:00:00Z',
        });
      },
    );

    render(<SignInPage />);

    await user.type(screen.getByLabelText('Email'), 'test@example.com');
    await user.type(screen.getByLabelText('Password'), 'password123');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(screen.getByLabelText('Verification code')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Verify' })).toBeDisabled();

    await user.type(screen.getByLabelText('Verification code'), '123456');
    await user.click(screen.getByRole('button', { name: 'Verify' }));

    expect(verifyMutateMock).toHaveBeenCalledWith(
      {
        challengeToken: 'challenge-token',
        code: '123456',
      },
      expect.any(Object),
    );
  });

  it('resends email 2FA code from the verification step', async () => {
    const user = userEvent.setup();

    mutateMock.mockImplementation(
      (_values: unknown, options: SignInMutationOptions) => {
        options.onSuccess({
          two_factor_required: true,
          challenge_token: 'challenge-token',
          expires_at: '2026-06-06T12:00:00Z',
        });
      },
    );

    render(<SignInPage />);

    await user.type(screen.getByLabelText('Email'), 'test@example.com');
    await user.type(screen.getByLabelText('Password'), 'password123');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    await user.click(screen.getByRole('button', { name: 'Resend code' }));

    expect(resendMutateMock).toHaveBeenCalledWith(
      { challengeToken: 'challenge-token' },
      expect.any(Object),
    );
  });

  it('shows the pending challenge demo mailbox email', async () => {
    const user = userEvent.setup();

    mutateMock.mockImplementation(
      (_values: unknown, options: SignInMutationOptions) => {
        options.onSuccess({
          two_factor_required: true,
          challenge_token: 'challenge-token',
          expires_at: '2026-06-06T12:00:00Z',
        });
      },
    );
    vi.mocked(useTwoFactorDemoEmails).mockReturnValue(
      createUseTwoFactorDemoEmailsMock({
        data: {
          demo_emails: [
            {
              id: 1,
              recipient_email: 'test@example.com',
              subject: 'Email 2FA Login Code',
              body_text: 'Code: 123456\nExpires at: 2026-06-06T12:10:00Z',
              body_html: null,
              kind: 'email_two_factor_login',
              metadata: { email_two_factor_challenge_id: 10 },
              read_at: null,
              created_at: '2026-06-06T12:00:00Z',
            },
          ],
        },
        isSuccess: true,
        status: 'success',
      }),
    );

    render(<SignInPage />);

    await user.type(screen.getByLabelText('Email'), 'test@example.com');
    await user.type(screen.getByLabelText('Password'), 'password123');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    await user.click(screen.getByRole('button', { name: 'Open demo mailbox' }));

    expect(useTwoFactorDemoEmails).toHaveBeenLastCalledWith('challenge-token');
    expect(screen.getByText('Email 2FA Login Code')).toBeInTheDocument();
    expect(screen.getByText(/Code: 123456/)).toBeInTheDocument();
  });

  it('clears the pending challenge after successful verification', async () => {
    const user = userEvent.setup();

    mutateMock.mockImplementation(
      (_values: unknown, options: SignInMutationOptions) => {
        options.onSuccess({
          two_factor_required: true,
          challenge_token: 'challenge-token',
          expires_at: '2026-06-06T12:00:00Z',
        });
      },
    );
    verifyMutateMock.mockImplementation(
      (_values: unknown, options: VerifyMutationOptions) => {
        options.onSuccess?.();
      },
    );

    render(<SignInPage />);

    await user.type(screen.getByLabelText('Email'), 'test@example.com');
    await user.type(screen.getByLabelText('Password'), 'password123');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    await user.type(screen.getByLabelText('Verification code'), '123456');
    await user.click(screen.getByRole('button', { name: 'Verify' }));

    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(
      screen.queryByLabelText('Verification code'),
    ).not.toBeInTheDocument();
  });

  it('cancels the email 2FA challenge and returns to password sign in', async () => {
    const user = userEvent.setup();

    mutateMock.mockImplementation(
      (_values: unknown, options: SignInMutationOptions) => {
        options.onSuccess({
          two_factor_required: true,
          challenge_token: 'challenge-token',
          expires_at: '2026-06-06T12:00:00Z',
        });
      },
    );

    render(<SignInPage />);

    await user.type(screen.getByLabelText('Email'), 'test@example.com');
    await user.type(screen.getByLabelText('Password'), 'password123');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
    expect(
      screen.queryByLabelText('Verification code'),
    ).not.toBeInTheDocument();
  });

  it('shows validation errors for invalid input', async () => {
    const user = userEvent.setup();

    render(<SignInPage />);

    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(screen.getByText('Email is required')).toBeInTheDocument();
    expect(screen.getByText('Password is required')).toBeInTheDocument();

    expect(mutateMock).not.toHaveBeenCalled();
  });

  it('disables fields and button while pending', () => {
    vi.mocked(useSignIn).mockReturnValue(
      createUseSignInMock({
        isIdle: false,
        isPending: true,
        status: 'pending',
      }),
    );

    render(<SignInPage />);

    expect(screen.getByLabelText('Email')).toBeDisabled();
    expect(screen.getByLabelText('Password')).toBeDisabled();

    expect(
      screen.getByRole('button', { name: 'Signing in...' }),
    ).toBeDisabled();
  });

  it('renders api error state', () => {
    vi.mocked(useSignIn).mockReturnValue(
      createUseSignInMock({
        isIdle: false,
        isError: true,
        status: 'error',
        error: {
          error: {
            code: 'invalid_credentials',
            message: 'Invalid email or password',
            details: {},
          },
        },
      }),
    );

    render(<SignInPage />);

    expect(
      screen.getByRole('heading', { name: 'Something went wrong' }),
    ).toBeInTheDocument();

    expect(screen.getByText('Invalid email or password')).toBeInTheDocument();
  });

  it('renders wrong code error state', () => {
    vi.mocked(useVerifyTwoFactor).mockReturnValue(
      createUseVerifyTwoFactorMock({
        isIdle: false,
        isError: true,
        status: 'error',
        error: {
          error: {
            code: 'two_factor_code_invalid',
            message: 'Invalid verification code',
            details: {},
          },
        },
      }),
    );

    render(<SignInPage />);

    expect(
      screen.getByRole('heading', { name: 'Something went wrong' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Invalid verification code')).toBeInTheDocument();
  });
});
