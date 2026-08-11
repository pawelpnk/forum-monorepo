import type { MouseEvent, ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SignUpPage } from './SignUpPage';
import { useSignUp } from '../../hooks/queries/auth/useSignUp';

type ApiErrorLike = {
  error?: {
    code?: string;
    message?: string;
    details?: unknown;
  };
};

type UseSignUpReturn = ReturnType<typeof useSignUp>;

const mutateMock = vi.fn();

vi.mock('../../hooks/queries/auth/useSignUp', () => ({
  useSignUp: vi.fn(),
}));

vi.mock('@tanstack/react-router', () => ({
  Link: ({
    children,
    to,
    className,
    onClick,
  }: {
    children: ReactNode;
    to: string;
    className?: string;
    onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
  }) => (
    <a
      href={to}
      className={className}
      onClick={(event) => {
        event.preventDefault();
        onClick?.(event);
      }}
    >
      {children}
    </a>
  ),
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

function createUseSignUpMock(
  overrides: Partial<UseSignUpReturn> = {},
): UseSignUpReturn {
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
  } as UseSignUpReturn;
}

describe('SignUpPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(useSignUp).mockReturnValue(createUseSignUpMock());
  });

  it('renders sign up form', () => {
    render(<SignUpPage />);

    expect(
      screen.getByRole('heading', { name: 'Sign up' }),
    ).toBeInTheDocument();

    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Username')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
    expect(screen.getByLabelText('Confirm password')).toBeInTheDocument();
    expect(
      screen.getByText(/intended exclusively for use with fictional data/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/tester42@example\.com/i)).toBeInTheDocument();
    expect(
      screen.getByLabelText(/I accept the Terms of Use/i),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Terms of Use' })).toHaveAttribute(
      'href',
      '/terms',
    );
    expect(
      screen.getByRole('link', { name: 'Privacy Policy' }),
    ).toHaveAttribute('href', '/privacy');

    expect(screen.getByRole('button', { name: 'Sign up' })).toBeInTheDocument();
  });

  it('submits sign up form with valid data', async () => {
    const user = userEvent.setup();

    render(<SignUpPage />);

    await user.type(screen.getByLabelText('Email'), 'test@example.com');
    await user.type(screen.getByLabelText('Username'), 'testuser');
    await user.type(screen.getByLabelText('Password'), 'password123');
    await user.type(screen.getByLabelText('Confirm password'), 'password123');
    await user.click(screen.getByLabelText(/I accept the Terms of Use/i));

    await user.click(screen.getByRole('button', { name: 'Sign up' }));

    expect(mutateMock).toHaveBeenCalledWith({
      user: {
        email: 'test@example.com',
        username: 'testuser',
        password: 'password123',
        password_confirmation: 'password123',
        terms_accepted: true,
      },
    });
  });

  it('shows validation errors for invalid input', async () => {
    const user = userEvent.setup();

    render(<SignUpPage />);

    await user.click(screen.getByRole('button', { name: 'Sign up' }));

    expect(screen.getByText('Email is required')).toBeInTheDocument();
    expect(screen.getByText('Username is required')).toBeInTheDocument();
    expect(
      screen.getByText('Password must be at least 8 characters'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Password confirmation is required'),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'You must accept the Terms of Use and read the Privacy Policy',
      ),
    ).toBeInTheDocument();

    expect(mutateMock).not.toHaveBeenCalled();
  });

  it('shows validation error for non-example.com email domains', async () => {
    const user = userEvent.setup();

    render(<SignUpPage />);

    await user.type(screen.getByLabelText('Email'), 'test@gmail.com');
    await user.type(screen.getByLabelText('Username'), 'testuser');
    await user.type(screen.getByLabelText('Password'), 'password123');
    await user.type(screen.getByLabelText('Confirm password'), 'password123');
    await user.click(screen.getByLabelText(/I accept the Terms of Use/i));

    await user.click(screen.getByRole('button', { name: 'Sign up' }));

    expect(
      screen.getByText(
        'Use a fictional email address in the example.com domain',
      ),
    ).toBeInTheDocument();
    expect(mutateMock).not.toHaveBeenCalled();
  });

  it('disables fields and button while pending', () => {
    vi.mocked(useSignUp).mockReturnValue(
      createUseSignUpMock({
        isIdle: false,
        isPending: true,
        status: 'pending',
      }),
    );

    render(<SignUpPage />);

    expect(screen.getByLabelText('Email')).toBeDisabled();
    expect(screen.getByLabelText('Username')).toBeDisabled();
    expect(screen.getByLabelText('Password')).toBeDisabled();
    expect(screen.getByLabelText('Confirm password')).toBeDisabled();
    expect(screen.getByLabelText(/I accept the Terms of Use/i)).toBeDisabled();

    expect(
      screen.getByRole('button', { name: 'Creating account...' }),
    ).toBeDisabled();
  });

  it('renders api error state', () => {
    vi.mocked(useSignUp).mockReturnValue(
      createUseSignUpMock({
        isIdle: false,
        isError: true,
        status: 'error',
        error: {
          error: {
            code: 'email_taken',
            message: 'Email has already been taken',
            details: {},
          },
        },
      }),
    );

    render(<SignUpPage />);

    expect(
      screen.getByRole('heading', { name: 'Something went wrong' }),
    ).toBeInTheDocument();

    expect(
      screen.getByText('Email has already been taken'),
    ).toBeInTheDocument();
  });
});
