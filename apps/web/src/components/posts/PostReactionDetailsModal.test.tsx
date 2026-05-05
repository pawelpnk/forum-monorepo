import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiError } from '@forum/shared';
import { PostReactionDetailsModal } from './PostReactionDetailsModal';
import { usePostReactionDetails } from '../../hooks/queries/posts/usePostReactionDetails';

type UsePostReactionDetailsReturn = ReturnType<typeof usePostReactionDetails>;

function createUsePostReactionDetailsMock(
  overrides: Partial<UsePostReactionDetailsReturn> = {},
): UsePostReactionDetailsReturn {
  return {
    data: undefined,
    error: null,
    isLoading: false,
    isError: false,
    isPending: false,
    isSuccess: false,
    status: 'pending',
    fetchStatus: 'idle',
    refetch: vi.fn(),
    ...overrides,
  } as UsePostReactionDetailsReturn;
}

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

describe('PostReactionDetailsModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(usePostReactionDetails).mockReturnValue(
      createUsePostReactionDetailsMock({
        data: {
          likes: [{ id: 1, username: 'alice' }],
          dislikes: [{ id: 2, username: 'bob' }],
        },
        isSuccess: true,
        status: 'success',
      }),
    );
  });

  it('renders loading state', () => {
    vi.mocked(usePostReactionDetails).mockReturnValue(
      createUsePostReactionDetailsMock({
        isLoading: true,
      }),
    );

    render(
      <PostReactionDetailsModal
        topicId={7}
        postId={5}
        open={true}
        onClose={vi.fn()}
      />,
    );

    expect(screen.getByText('Loading reactions...')).toBeInTheDocument();
  });

  it('renders likes and dislikes', () => {
    render(
      <PostReactionDetailsModal
        topicId={7}
        postId={5}
        open={true}
        onClose={vi.fn()}
      />,
    );

    expect(screen.getByText('Reactions')).toBeInTheDocument();
    expect(screen.getByText('Likes')).toBeInTheDocument();
    expect(screen.getByText('Dislikes')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'alice' })).toHaveAttribute(
      'href',
      '/users/alice',
    );
    expect(screen.getByRole('link', { name: 'bob' })).toHaveAttribute(
      'href',
      '/users/bob',
    );
  });

  it('renders empty states', () => {
    vi.mocked(usePostReactionDetails).mockReturnValue(
      createUsePostReactionDetailsMock({
        data: {
          likes: [],
          dislikes: [],
        },
        isSuccess: true,
        status: 'success',
      }),
    );

    render(
      <PostReactionDetailsModal
        topicId={7}
        postId={5}
        open={true}
        onClose={vi.fn()}
      />,
    );

    expect(screen.getByText('No likes yet.')).toBeInTheDocument();
    expect(screen.getByText('No dislikes yet.')).toBeInTheDocument();
  });

  it('renders error state', () => {
    vi.mocked(usePostReactionDetails).mockReturnValue(
      createUsePostReactionDetailsMock({
        error: {
          error: {
            code: 'not_found',
            message: 'Post not found',
            details: {},
          },
        } as ApiError,
      }),
    );

    render(
      <PostReactionDetailsModal
        topicId={7}
        postId={5}
        open={true}
        onClose={vi.fn()}
      />,
    );

    expect(screen.getByText('Post not found')).toBeInTheDocument();
  });

  it('calls onClose when close button clicked', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(
      <PostReactionDetailsModal
        topicId={7}
        postId={5}
        open={true}
        onClose={onClose}
      />,
    );

    await user.click(
      screen.getByRole('button', { name: 'Close reactions modal' }),
    );

    expect(onClose).toHaveBeenCalledOnce();
  });
});
