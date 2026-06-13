import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiError, Post } from '@forum/shared';
import { PostReactionControls } from './PostReactionControls';
import { useTogglePostReaction } from '../../hooks/queries/posts/useTogglePostReaction';
import { usePostReactionDetails } from '../../hooks/queries/posts/usePostReactionDetails';

type UseTogglePostReactionReturn = ReturnType<typeof useTogglePostReaction>;
type UsePostReactionDetailsReturn = ReturnType<typeof usePostReactionDetails>;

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
    author: {
      id: 1,
      username: 'author',
      role: 'member',
    },
    body: 'Helpful reply',
    can_edit: false,
    can_delete: false,
    reaction_score: 3,
    my_reaction: null,
    can_react: true,
    mentioned_users: [],
    ...overrides,
  };
}

function createUsePostReactionDetailsMock(
  overrides: Partial<UsePostReactionDetailsReturn> = {},
): UsePostReactionDetailsReturn {
  return {
    data: {
      likes: [{ id: 1, username: 'alice' }],
      dislikes: [{ id: 2, username: 'bob' }],
    },
    error: null,
    isLoading: false,
    isError: false,
    isPending: false,
    isSuccess: true,
    status: 'success',
    fetchStatus: 'idle',
    refetch: vi.fn(),
    ...overrides,
  } as UsePostReactionDetailsReturn;
}

vi.mock('../../hooks/queries/posts/useTogglePostReaction', () => ({
  useTogglePostReaction: vi.fn(),
}));

vi.mock('../../hooks/queries/posts/usePostReactionDetails', () => ({
  usePostReactionDetails: vi.fn(),
}));

vi.mock('@tanstack/react-router', () => ({
  Link: ({
    children,
    params,
  }: {
    children: ReactNode;
    params: { username: string };
  }) => <a href={`/users/${params.username}`}>{children}</a>,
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
    vi.mocked(usePostReactionDetails).mockReturnValue(
      createUsePostReactionDetailsMock(),
    );
  });

  it('leaves score rendering to the post card', () => {
    render(<PostReactionControls topicId={7} post={createPost()} />);

    expect(
      screen.queryByLabelText('Post reaction score'),
    ).not.toBeInTheDocument();
  });

  it('renders View reactions button', () => {
    render(<PostReactionControls topicId={7} post={createPost()} />);

    expect(
      screen.getByRole('button', { name: 'View reactions' }),
    ).toBeInTheDocument();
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

  it('clicking View reactions opens modal', async () => {
    const user = userEvent.setup();

    render(<PostReactionControls topicId={7} post={createPost()} />);

    await user.click(screen.getByRole('button', { name: 'View reactions' }));

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('alice')).toBeInTheDocument();
  });

  it('details button does not call toggle reaction mutation', async () => {
    const user = userEvent.setup();

    render(<PostReactionControls topicId={7} post={createPost()} />);

    await user.click(screen.getByRole('button', { name: 'View reactions' }));

    expect(mutateMock).not.toHaveBeenCalled();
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
