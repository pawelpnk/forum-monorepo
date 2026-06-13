import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Poll } from '@forum/shared';
import { useVotePoll } from '../../hooks/queries/polls/useVotePoll';
import { useAuth } from '../../ui/auth/useAuth';
import { PollView } from './PollView';

type UseAuthReturn = ReturnType<typeof useAuth>;
type UseVotePollReturn = ReturnType<typeof useVotePoll>;

const voteMutateMock = vi.fn();

vi.mock('../../ui/auth/useAuth', () => ({
  useAuth: vi.fn(),
}));

vi.mock('../../hooks/queries/polls/useVotePoll', () => ({
  useVotePoll: vi.fn(),
}));

function createPoll(overrides: Partial<Poll> = {}): Poll {
  return {
    id: 7,
    question: 'Which feature next?',
    closes_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    expired: false,
    can_vote: true,
    total_votes: 0,
    user_voted: false,
    user_vote_option_id: null,
    options: [
      {
        id: 1,
        body: 'Polls',
        position: 0,
        votes_count: 0,
        percentage: 0,
      },
      {
        id: 2,
        body: 'Games',
        position: 1,
        votes_count: 0,
        percentage: 0,
      },
    ],
    ...overrides,
  };
}

function createUseAuthMock(
  overrides: Partial<UseAuthReturn> = {},
): UseAuthReturn {
  return {
    user: null,
    status: 'authenticated',
    setSession: vi.fn(),
    setUser: vi.fn(),
    setStatus: vi.fn(),
    clearSession: vi.fn(),
    ...overrides,
  };
}

function createVoteMutationMock(
  overrides: Partial<UseVotePollReturn> = {},
): UseVotePollReturn {
  return {
    mutate: voteMutateMock,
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
  } as UseVotePollReturn;
}

describe('PollView', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useAuth).mockReturnValue(createUseAuthMock());
    vi.mocked(useVotePoll).mockReturnValue(createVoteMutationMock());
  });

  it('renders question and options', () => {
    render(<PollView poll={createPoll()} topicId={4} />);

    expect(screen.getByText('Which feature next?')).toBeInTheDocument();
    expect(screen.getByText(/^Ends in/)).toBeInTheDocument();
    expect(screen.getByLabelText('Polls')).toBeInTheDocument();
    expect(screen.getByLabelText('Games')).toBeInTheDocument();
  });

  it('shows active poll status', () => {
    render(
      <PollView
        poll={createPoll({
          closes_at: new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString(),
        })}
      />,
    );

    expect(screen.getByText('Ends in 3 hours')).toBeInTheDocument();
  });

  it('lets authenticated user select an option and vote', async () => {
    const user = userEvent.setup();

    render(<PollView poll={createPoll()} topicId={4} />);

    expect(screen.getByRole('button', { name: 'Vote' })).toBeDisabled();

    await user.click(screen.getByLabelText('Polls'));
    await user.click(screen.getByRole('button', { name: 'Vote' }));

    expect(voteMutateMock).toHaveBeenCalledWith({
      pollId: 7,
      pollOptionId: 1,
      topicId: 4,
    });
  });

  it('shows results and sign-in hint for guests', () => {
    vi.mocked(useAuth).mockReturnValue(createUseAuthMock({ status: 'guest' }));

    render(
      <PollView
        poll={createPoll({
          can_vote: false,
          total_votes: 1,
          options: [
            {
              id: 1,
              body: 'Polls',
              position: 0,
              votes_count: 1,
              percentage: 100,
            },
            {
              id: 2,
              body: 'Games',
              position: 1,
              votes_count: 0,
              percentage: 0,
            },
          ],
        })}
      />,
    );

    expect(screen.getByText('Sign in to vote')).toBeInTheDocument();
    expect(screen.getByText('100% (1)')).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Vote' }),
    ).not.toBeInTheDocument();
  });

  it('shows results and highlights selected option after voting', () => {
    render(
      <PollView
        poll={createPoll({
          can_vote: false,
          total_votes: 2,
          user_voted: true,
          user_vote_option_id: 2,
          options: [
            {
              id: 1,
              body: 'Polls',
              position: 0,
              votes_count: 1,
              percentage: 50,
            },
            {
              id: 2,
              body: 'Games',
              position: 1,
              votes_count: 1,
              percentage: 50,
            },
          ],
        })}
      />,
    );

    expect(screen.getAllByText('50% (1)')).toHaveLength(2);
    expect(
      screen.queryByRole('button', { name: 'Vote' }),
    ).not.toBeInTheDocument();
    expect(screen.getByText('2 total votes')).toBeInTheDocument();
  });

  it('shows results and hides vote controls for expired polls', () => {
    render(
      <PollView
        poll={createPoll({
          closes_at: new Date(Date.now() - 60 * 1000).toISOString(),
          expired: true,
          can_vote: false,
          total_votes: 1,
          options: [
            {
              id: 1,
              body: 'Polls',
              position: 0,
              votes_count: 1,
              percentage: 100,
            },
            {
              id: 2,
              body: 'Games',
              position: 1,
              votes_count: 0,
              percentage: 0,
            },
          ],
        })}
      />,
    );

    expect(screen.getByText('Poll closed')).toBeInTheDocument();
    expect(screen.getByText('100% (1)')).toBeInTheDocument();
    expect(screen.queryByLabelText('Polls')).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Vote' }),
    ).not.toBeInTheDocument();
  });
});
