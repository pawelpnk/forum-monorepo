import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiError, PublicUser } from '@forum/shared';
import { UserReactionControls } from './UserReactionControls';
import { useToggleUserReaction } from '../../hooks/queries/users/useToggleUserReaction';

type UseToggleUserReactionReturn = ReturnType<typeof useToggleUserReaction>;

const mutateMock = vi.fn();

function createUseToggleUserReactionMock(
  overrides: Partial<UseToggleUserReactionReturn> = {},
): UseToggleUserReactionReturn {
  return {
    mutate: mutateMock,
    mutateAsync: vi.fn(),
    reset: vi.fn(),
    status: 'idle',
    isIdle: true,
    isPending: false,
    isSuccess: false,
    isError: false,
    isPaused: false,
    failureCount: 0,
    failureReason: null,
    data: undefined,
    error: null,
    variables: undefined,
    submittedAt: 0,
    context: undefined,
    ...overrides,
  } as UseToggleUserReactionReturn;
}

function createUser(overrides: Partial<PublicUser> = {}): PublicUser {
  return {
    id: 2,
    username: 'alice',
    role: 'member',
    online: false,
    last_seen_at: null,
    reaction_score: 4,
    my_reaction: null,
    can_react: true,
    followed_by_current_user: false,
    can_follow: true,
    followers_count: 0,
    following_count: 0,
    ...overrides,
  };
}

vi.mock('../../hooks/queries/users/useToggleUserReaction', () => ({
  useToggleUserReaction: vi.fn(),
}));

vi.mock('../../ui/feedback/ErrorState', () => ({
  ErrorState: ({
    error,
  }: {
    error: { message?: string; error?: { message?: string } };
  }) => <div>{error.message ?? error.error?.message ?? 'Error'}</div>,
}));

describe('UserReactionControls', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useToggleUserReaction).mockReturnValue(
      createUseToggleUserReactionMock(),
    );
  });

  it('shows reaction controls for another user', () => {
    render(<UserReactionControls username="alice" user={createUser()} />);

    expect(screen.getByLabelText('User reaction score')).toHaveTextContent(
      'Score 4',
    );
    expect(
      screen.getByRole('button', { name: 'Like user' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Dislike user' }),
    ).toBeInTheDocument();
  });

  it('shows score only for own profile', () => {
    render(
      <UserReactionControls
        username="alice"
        user={createUser({ can_react: false })}
      />,
    );

    expect(screen.getByLabelText('User reaction score')).toHaveTextContent(
      'Score 4',
    );
    expect(
      screen.queryByRole('button', { name: 'Like user' }),
    ).not.toBeInTheDocument();
  });

  it('renders active reaction state', () => {
    render(
      <UserReactionControls
        username="alice"
        user={createUser({ my_reaction: 'like' })}
      />,
    );

    expect(screen.getByRole('button', { name: 'Like user' })).toHaveClass(
      'bg-emerald-100',
    );
  });

  it('calls mutation when like is clicked', async () => {
    const user = userEvent.setup();

    render(<UserReactionControls username="alice" user={createUser()} />);

    await user.click(screen.getByRole('button', { name: 'Like user' }));

    expect(mutateMock).toHaveBeenCalledWith({ kind: 'like' });
  });

  it('renders API error from mutation', () => {
    vi.mocked(useToggleUserReaction).mockReturnValue(
      createUseToggleUserReactionMock({
        error: {
          error: {
            code: 'forbidden',
            message: 'You cannot react to yourself',
            details: {},
          },
        } as ApiError,
      }),
    );

    render(<UserReactionControls username="alice" user={createUser()} />);

    expect(
      screen.getByText('You cannot react to yourself'),
    ).toBeInTheDocument();
  });
});
