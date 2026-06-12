import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiError, Post } from '@forum/shared';
import { useCreateBookmark } from '../../hooks/queries/bookmarks/useCreateBookmark';
import { useDeleteBookmark } from '../../hooks/queries/bookmarks/useDeleteBookmark';
import { useDeletePost } from '../../hooks/queries/posts/useDeletePost';
import { usePostReactionDetails } from '../../hooks/queries/posts/usePostReactionDetails';
import { useTogglePostReaction } from '../../hooks/queries/posts/useTogglePostReaction';
import { useUpdatePost } from '../../hooks/queries/posts/useUpdatePost';
import { PostCard } from './PostCard';

type UseCreateBookmarkReturn = ReturnType<typeof useCreateBookmark>;
type UseDeleteBookmarkReturn = ReturnType<typeof useDeleteBookmark>;
type UseDeletePostReturn = ReturnType<typeof useDeletePost>;
type UsePostReactionDetailsReturn = ReturnType<typeof usePostReactionDetails>;
type UseTogglePostReactionReturn = ReturnType<typeof useTogglePostReaction>;
type UseUpdatePostReturn = ReturnType<typeof useUpdatePost>;

const createBookmarkMutateMock = vi.fn();
const deleteBookmarkMutateMock = vi.fn();
const deletePostMutateMock = vi.fn();
const toggleReactionMutateMock = vi.fn();
const updatePostMutateMock = vi.fn();

vi.mock('@tanstack/react-router', () => ({
  Link: ({
    children,
    params,
  }: {
    children: ReactNode;
    params?: Record<string, string>;
  }) => (
    <a href={params?.username ? `/users/${params.username}` : '#'}>
      {children}
    </a>
  ),
}));

vi.mock('../../hooks/queries/bookmarks/useCreateBookmark', () => ({
  useCreateBookmark: vi.fn(),
}));

vi.mock('../../hooks/queries/bookmarks/useDeleteBookmark', () => ({
  useDeleteBookmark: vi.fn(),
}));

vi.mock('../../hooks/queries/posts/useDeletePost', () => ({
  useDeletePost: vi.fn(),
}));

vi.mock('../../hooks/queries/posts/usePostReactionDetails', () => ({
  usePostReactionDetails: vi.fn(),
}));

vi.mock('../../hooks/queries/posts/useTogglePostReaction', () => ({
  useTogglePostReaction: vi.fn(),
}));

vi.mock('../../hooks/queries/posts/useUpdatePost', () => ({
  useUpdatePost: vi.fn(),
}));

vi.mock('../reports/ReportContentModal', () => ({
  ReportContentModal: ({ reportableId }: { reportableId: number }) => (
    <div role="dialog">Report post {reportableId}</div>
  ),
}));

function createPost(overrides: Partial<Post> = {}): Post {
  return {
    id: 1,
    topic_id: 7,
    user_id: 1,
    created_at: '2026-06-08T12:00:00.000Z',
    author: {
      id: 1,
      username: 'alice',
      role: 'member',
    },
    body: 'First post',
    can_edit: false,
    can_delete: false,
    reaction_score: 0,
    my_reaction: null,
    can_react: false,
    bookmarked: false,
    can_bookmark: false,
    mentioned_users: [],
    ...overrides,
  };
}

function createMutationMock<T>(
  mutate: ReturnType<typeof vi.fn>,
  overrides: Partial<T> = {},
): T {
  return {
    mutate,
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
  } as T;
}

function createPostReactionDetailsMock(
  overrides: Partial<UsePostReactionDetailsReturn> = {},
): UsePostReactionDetailsReturn {
  return {
    data: {
      likes: [],
      dislikes: [],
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

function renderPostCard({
  isHighlighted = false,
  post = createPost(),
}: {
  isHighlighted?: boolean;
  post?: Post;
} = {}) {
  render(
    <PostCard
      displayNumber={1}
      isHighlighted={isHighlighted}
      post={post}
      topicId={7}
    />,
  );
}

describe('PostCard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useCreateBookmark).mockReturnValue(
      createMutationMock<UseCreateBookmarkReturn>(createBookmarkMutateMock),
    );
    vi.mocked(useDeleteBookmark).mockReturnValue(
      createMutationMock<UseDeleteBookmarkReturn>(deleteBookmarkMutateMock),
    );
    vi.mocked(useDeletePost).mockReturnValue(
      createMutationMock<UseDeletePostReturn>(deletePostMutateMock),
    );
    vi.mocked(usePostReactionDetails).mockReturnValue(
      createPostReactionDetailsMock(),
    );
    vi.mocked(useTogglePostReaction).mockReturnValue(
      createMutationMock<UseTogglePostReactionReturn>(toggleReactionMutateMock),
    );
    vi.mocked(useUpdatePost).mockReturnValue(
      createMutationMock<UseUpdatePostReturn>(updatePostMutateMock),
    );
  });

  it('renders author, admin badge, body, metadata, and reactions', () => {
    renderPostCard({
      post: createPost({
        author: { id: 2, username: 'moderator', role: 'admin', online: true },
        can_react: true,
        reaction_score: 3,
      }),
    });

    expect(screen.getByRole('link', { name: 'moderator' })).toHaveAttribute(
      'href',
      '/users/moderator',
    );
    expect(screen.getByText('Admin')).toBeInTheDocument();
    expect(screen.getByLabelText('Online')).toBeInTheDocument();
    expect(screen.queryByText(/Last seen/)).not.toBeInTheDocument();
    expect(screen.getByText('First post')).toBeInTheDocument();
    expect(screen.getByText('Post #1')).toBeInTheDocument();
    expect(screen.getByLabelText('Post reaction score')).toHaveTextContent(
      'Score 3',
    );
    expect(
      screen.getByRole('button', { name: 'Like post' }),
    ).toBeInTheDocument();
  });

  it('renders Save/Edit/Delete based on capability flags', async () => {
    const user = userEvent.setup();

    renderPostCard({
      post: createPost({
        can_bookmark: true,
        can_edit: true,
        can_delete: true,
      }),
    });

    await user.click(screen.getByRole('button', { name: 'Save post' }));

    expect(
      screen.getByRole('button', { name: 'Edit post' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Delete post' }),
    ).toBeInTheDocument();
    expect(createBookmarkMutateMock).toHaveBeenCalledWith({
      bookmarkableType: 'Post',
      bookmarkableId: 1,
    });
  });

  it('renders active saved state and unsaves bookmarked posts', async () => {
    const user = userEvent.setup();

    renderPostCard({
      post: createPost({ bookmarked: true, can_bookmark: true }),
    });

    await user.click(screen.getByRole('button', { name: 'Remove bookmark' }));

    expect(deleteBookmarkMutateMock).toHaveBeenCalledWith({
      bookmarkableType: 'Post',
      bookmarkableId: 1,
    });
  });

  it('opens report modal when reporting is allowed', async () => {
    const user = userEvent.setup();

    renderPostCard({ post: createPost({ can_report: true }) });

    await user.click(screen.getByRole('button', { name: 'Report post' }));

    expect(screen.getByRole('dialog')).toHaveTextContent('Report post 1');
  });

  it('hides report action when reporting is not allowed', () => {
    renderPostCard({ post: createPost({ can_report: false }) });

    expect(
      screen.queryByRole('button', { name: 'Report post' }),
    ).not.toBeInTheDocument();
  });

  it('edits posts inline', async () => {
    const user = userEvent.setup();

    renderPostCard({ post: createPost({ can_edit: true }) });

    await user.click(screen.getByRole('button', { name: 'Edit post' }));
    await user.clear(screen.getByRole('textbox', { name: 'Edit post 1' }));
    await user.type(
      screen.getByRole('textbox', { name: 'Edit post 1' }),
      'Updated body',
    );
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(updatePostMutateMock).toHaveBeenCalledWith(
      { postId: 1, body: 'Updated body' },
      expect.objectContaining({ onSuccess: expect.any(Function) }),
    );
  });

  it('cancels editing and resets update errors', async () => {
    const user = userEvent.setup();
    const resetMock = vi.fn();
    vi.mocked(useUpdatePost).mockReturnValue(
      createMutationMock<UseUpdatePostReturn>(updatePostMutateMock, {
        reset: resetMock,
      }),
    );

    renderPostCard({ post: createPost({ can_edit: true }) });

    await user.click(screen.getByRole('button', { name: 'Edit post' }));
    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(
      screen.queryByRole('textbox', { name: 'Edit post 1' }),
    ).not.toBeInTheDocument();
    expect(resetMock).toHaveBeenCalled();
  });

  it('deletes posts only when confirmed', async () => {
    const user = userEvent.setup();
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);

    renderPostCard({ post: createPost({ can_delete: true }) });

    await user.click(screen.getByRole('button', { name: 'Delete post' }));

    expect(confirmSpy).toHaveBeenCalledWith('Delete this post?');
    expect(deletePostMutateMock).toHaveBeenCalledWith(1);
  });

  it('does not delete posts when confirmation is cancelled', async () => {
    const user = userEvent.setup();
    vi.spyOn(window, 'confirm').mockReturnValue(false);

    renderPostCard({ post: createPost({ can_delete: true }) });

    await user.click(screen.getByRole('button', { name: 'Delete post' }));

    expect(deletePostMutateMock).not.toHaveBeenCalled();
  });

  it('applies highlighted styling', () => {
    renderPostCard({ isHighlighted: true });

    expect(document.getElementById('post-1')).toHaveClass('ring-amber-400');
  });

  it('renders mutation errors', () => {
    vi.mocked(useUpdatePost).mockReturnValue(
      createMutationMock<UseUpdatePostReturn>(updatePostMutateMock, {
        error: {
          error: {
            code: 'forbidden',
            message: 'You cannot edit this post',
            details: {},
          },
        } as ApiError,
      }),
    );

    renderPostCard();

    expect(screen.getByText('You cannot edit this post')).toBeInTheDocument();
  });
});
