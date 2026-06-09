import type { ApiError, User } from '@forum/shared';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EmailTwoFactorSettingsCard } from './EmailTwoFactorSettingsCard';
import { useStartEmailTwoFactor } from '../../hooks/queries/account/useStartEmailTwoFactor';
import { useConfirmEmailTwoFactor } from '../../hooks/queries/account/useConfirmEmailTwoFactor';
import { useDisableEmailTwoFactor } from '../../hooks/queries/account/useDisableEmailTwoFactor';

type UseStartEmailTwoFactorReturn = ReturnType<typeof useStartEmailTwoFactor>;
type UseConfirmEmailTwoFactorReturn = ReturnType<
  typeof useConfirmEmailTwoFactor
>;
type UseDisableEmailTwoFactorReturn = ReturnType<
  typeof useDisableEmailTwoFactor
>;
type MutationOptions<TData> = {
  onSuccess?: (data: TData) => void;
};

const startMutateMock = vi.fn();
const confirmMutateMock = vi.fn();
const disableMutateMock = vi.fn();

const user: User = {
  id: 1,
  email: 'alice@example.com',
  username: 'alice',
  role: 'member',
  email_two_factor_enabled: false,
};

vi.mock('../../hooks/queries/account/useStartEmailTwoFactor', () => ({
  useStartEmailTwoFactor: vi.fn(),
}));

vi.mock('../../hooks/queries/account/useConfirmEmailTwoFactor', () => ({
  useConfirmEmailTwoFactor: vi.fn(),
}));

vi.mock('../../hooks/queries/account/useDisableEmailTwoFactor', () => ({
  useDisableEmailTwoFactor: vi.fn(),
}));

function mutationMock<T>(mutate: ReturnType<typeof vi.fn>, overrides = {}) {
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
    mutate,
    mutateAsync: vi.fn(),
    reset: vi.fn(),
    context: undefined,
    ...overrides,
  } as T;
}

describe('EmailTwoFactorSettingsCard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useStartEmailTwoFactor).mockReturnValue(
      mutationMock<UseStartEmailTwoFactorReturn>(startMutateMock),
    );
    vi.mocked(useConfirmEmailTwoFactor).mockReturnValue(
      mutationMock<UseConfirmEmailTwoFactorReturn>(confirmMutateMock),
    );
    vi.mocked(useDisableEmailTwoFactor).mockReturnValue(
      mutationMock<UseDisableEmailTwoFactorReturn>(disableMutateMock),
    );
  });

  it('renders disabled badge', () => {
    render(<EmailTwoFactorSettingsCard user={user} />);

    expect(screen.getByText('Email 2FA')).toBeInTheDocument();
    expect(screen.getByText('Disabled')).toBeInTheDocument();
  });

  it('renders enabled badge', () => {
    render(
      <EmailTwoFactorSettingsCard
        user={{ ...user, email_two_factor_enabled: true }}
      />,
    );

    expect(screen.getByText('Enabled')).toBeInTheDocument();
  });

  it('starts enable flow and confirms the code', async () => {
    const actor = userEvent.setup();

    startMutateMock.mockImplementation(
      (
        _variables: undefined,
        options: MutationOptions<{
          challenge_token: string;
          expires_at: string;
        }>,
      ) => {
        options.onSuccess?.({
          challenge_token: 'challenge-token',
          expires_at: '2026-06-06T12:00:00Z',
        });
      },
    );

    render(<EmailTwoFactorSettingsCard user={user} />);

    await actor.click(screen.getByRole('button', { name: 'Enable' }));
    await actor.type(screen.getByLabelText('Verification code'), '123456');
    await actor.click(screen.getByRole('button', { name: 'Confirm' }));

    expect(startMutateMock).toHaveBeenCalledWith(undefined, expect.any(Object));
    expect(confirmMutateMock).toHaveBeenCalledWith(
      {
        challengeToken: 'challenge-token',
        code: '123456',
      },
      expect.any(Object),
    );
  });

  it('renders wrong code error', () => {
    const error: ApiError = {
      error: {
        code: 'two_factor_code_invalid',
        message: 'Invalid verification code',
        details: {},
      },
    };

    vi.mocked(useConfirmEmailTwoFactor).mockReturnValue(
      mutationMock<UseConfirmEmailTwoFactorReturn>(confirmMutateMock, {
        error,
        isError: true,
        status: 'error',
      }),
    );

    render(<EmailTwoFactorSettingsCard user={user} />);

    expect(screen.getByText('Invalid verification code')).toBeInTheDocument();
  });

  it('disables email 2FA with current password', async () => {
    const actor = userEvent.setup();

    render(
      <EmailTwoFactorSettingsCard
        user={{ ...user, email_two_factor_enabled: true }}
      />,
    );

    await actor.type(screen.getByLabelText('Current password'), 'password123');
    await actor.click(screen.getByRole('button', { name: 'Disable' }));

    expect(disableMutateMock).toHaveBeenCalledWith(
      { password: 'password123' },
      expect.any(Object),
    );
  });
});
