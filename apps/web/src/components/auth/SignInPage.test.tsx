import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SignInPage } from './SignInPage';
import { useSignIn } from '../../hooks/queries/auth/useSignIn';

type ApiErrorLike = {
  error?: {
    code?: string;
    message?: string;
    details?: unknown;
  };
};

type UseSignInReturn = ReturnType<typeof useSignIn>;

const mutateMock = vi.fn();

vi.mock('../../hooks/queries/auth/useSignIn', () => ({
  useSignIn: vi.fn(),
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

describe('SignInPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(useSignIn).mockReturnValue(createUseSignInMock());
  });

  it('renders sign in form', () => {
    render(<SignInPage />);

    expect(
      screen.getByRole('heading', { name: 'Sign in' }),
    ).toBeInTheDocument();

    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();

    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument();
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

    expect(mutateMock).toHaveBeenCalledWith({
      email: 'test@example.com',
      password: 'password123',
    });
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
});
