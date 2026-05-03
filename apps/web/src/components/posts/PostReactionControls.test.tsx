import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiError, Post } from '@forum/shared';
import { PostReactionControls } from './PostReactionControls';
import { useTogglePostReaction } from '../../hooks/queries/posts/useTogglePostReaction';

type UseTogglePostReactionReturn = ReturnType<typeof useTogglePostReaction>;

const mutateMock = vi.fn();

function createUseTogglePostReactionMock(
  overrides: Partial<UseTogglePostReactionReturn> = {},
): UseTogglePostReactionReturn {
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
  } as UseTogglePostReactionReturn;
}

function createPost(overrides: Partial<Post> = {}): Post {
  return {
    id: 5,
    topic_id: 7,
    user_id: 1,
    body: 'Helpful reply',
    can_edit: false,
    can_delete: false,
    reaction_score: 3,
    my_reaction: null,
    can_react: true,
    ...overrides,
  };
}

vi.mock('../../hooks/queries/posts/useTogglePostReaction', () => ({
  useTogglePostReaction: vi.fn(),
}));

vi.mock('../../ui/feedback/ErrorState', () => ({
  ErrorState: ({
    error,
  }: {
    error: { message?: string; error?: { message?: string } };
  }) => <div>{error.message ?? error.error?.message ?? 'Error'}</div>,
}));

describe('PostReactionControls', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useTogglePostReaction).mockReturnValue(
      createUseTogglePostReactionMock(),
    );
  });

  it('renders score', () => {
    render(<PostReactionControls topicId={7} post={createPost()} />);

    expect(screen.getByLabelText('Post reaction score')).toHaveTextContent(
      'Score 3',
    );
  });

  it('shows buttons when can_react is true', () => {
    render(<PostReactionControls topicId={7} post={createPost()} />);

    expect(
      screen.getByRole('button', { name: 'Like post' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Dislike post' }),
    ).toBeInTheDocument();
  });

  it('hides buttons when can_react is false', () => {
    render(
      <PostReactionControls
        topicId={7}
        post={createPost({ can_react: false })}
      />,
    );

    expect(
      screen.queryByRole('button', { name: 'Like post' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Dislike post' }),
    ).not.toBeInTheDocument();
  });

  it('highlights like when my_reaction is like', () => {
    render(
      <PostReactionControls
        topicId={7}
        post={createPost({ my_reaction: 'like' })}
      />,
    );

    expect(screen.getByRole('button', { name: 'Like post' })).toHaveClass(
      'bg-emerald-100',
    );
  });

  it('highlights dislike when my_reaction is dislike', () => {
    render(
      <PostReactionControls
        topicId={7}
        post={createPost({ my_reaction: 'dislike' })}
      />,
    );

    expect(screen.getByRole('button', { name: 'Dislike post' })).toHaveClass(
      'bg-rose-100',
    );
  });

  it('clicking like calls mutation with kind like', async () => {
    const user = userEvent.setup();

    render(<PostReactionControls topicId={7} post={createPost()} />);

    await user.click(screen.getByRole('button', { name: 'Like post' }));

    expect(mutateMock).toHaveBeenCalledWith({ postId: 5, kind: 'like' });
  });

  it('clicking dislike calls mutation with kind dislike', async () => {
    const user = userEvent.setup();

    render(<PostReactionControls topicId={7} post={createPost()} />);

    await user.click(screen.getByRole('button', { name: 'Dislike post' }));

    expect(mutateMock).toHaveBeenCalledWith({ postId: 5, kind: 'dislike' });
  });

  it('renders API error from mutation', () => {
    vi.mocked(useTogglePostReaction).mockReturnValue(
      createUseTogglePostReactionMock({
        error: {
          error: {
            code: 'forbidden',
            message: 'You cannot react to your own post',
            details: {},
          },
        } as ApiError,
      }),
    );

    render(<PostReactionControls topicId={7} post={createPost()} />);

    expect(
      screen.getByText('You cannot react to your own post'),
    ).toBeInTheDocument();
  });
});
