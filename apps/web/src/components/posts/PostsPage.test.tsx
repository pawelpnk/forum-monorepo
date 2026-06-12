import type { ReactNode } from 'react';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiError, Post } from '@forum/shared';
import { PostsPage } from './PostsPage';
import { useAuth } from '../../ui/auth/useAuth';
import { useUpdatePost } from '../../hooks/queries/posts/useUpdatePost';
import { useDeletePost } from '../../hooks/queries/posts/useDeletePost';
import { useTogglePostReaction } from '../../hooks/queries/posts/useTogglePostReaction';
import { usePostReactionDetails } from '../../hooks/queries/posts/usePostReactionDetails';
import { useCreateBookmark } from '../../hooks/queries/bookmarks/useCreateBookmark';
import { useDeleteBookmark } from '../../hooks/queries/bookmarks/useDeleteBookmark';
import { useCreateSubscription } from '../../hooks/queries/subscriptions/useCreateSubscription';
import { useDeleteSubscription } from '../../hooks/queries/subscriptions/useDeleteSubscription';
import { useMarkSubscriptionSeen } from '../../hooks/queries/subscriptions/useMarkSubscriptionSeen';

type UsePostsReturn = ReturnType<typeof usePosts>;
type UseCategoriesReturn = ReturnType<typeof useCategories>;
type UseAuthReturn = ReturnType<typeof useAuth>;
type UseUpdatePostReturn = ReturnType<typeof useUpdatePost>;
type UseDeletePostReturn = ReturnType<typeof useDeletePost>;
type UseTogglePostReactionReturn = ReturnType<typeof useTogglePostReaction>;
type UsePostReactionDetailsReturn = ReturnType<typeof usePostReactionDetails>;
type UseCreateBookmarkReturn = ReturnType<typeof useCreateBookmark>;
type UseDeleteBookmarkReturn = ReturnType<typeof useDeleteBookmark>;
type UseCreateSubscriptionReturn = ReturnType<typeof useCreateSubscription>;
type UseDeleteSubscriptionReturn = ReturnType<typeof useDeleteSubscription>;
type UseMarkSubscriptionSeenReturn = ReturnType<typeof useMarkSubscriptionSeen>;
type UseLocationReturn = ReturnType<typeof useLocation>;

const updateMutateMock = vi.fn();
const deleteMutateMock = vi.fn();
const toggleReactionMutateMock = vi.fn();
const createBookmarkMutateMock = vi.fn();
const deleteBookmarkMutateMock = vi.fn();
const createSubscriptionMutateMock = vi.fn();
const deleteSubscriptionMutateMock = vi.fn();
const markSubscriptionSeenMutateMock = vi.fn();
const scrollIntoViewMock = vi.fn();
const navigateMock = vi.fn();

type PostsData = NonNullable<UsePostsReturn['data']>;
type PostsMockData = Omit<PostsData, 'pagination'> & {
  pagination?: PostsData['pagination'];
};
type UsePostsMockOverrides = Partial<Omit<UsePostsReturn, 'data'>> & {
  data?: PostsMockData;
};

function createPagination(
  posts: PostsData['posts'],
  overrides: Partial<PostsData['pagination']> = {},
): PostsData['pagination'] {
  return {
    page: 1,
    per_page: 20,
    total_pages: 1,
    total_count: posts.length,
    has_next_page: false,
    has_prev_page: false,
    ...overrides,
  };
}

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

function createUsePostsMock(
  overrides: UsePostsMockOverrides = {},
): UsePostsReturn {
  const data = overrides.data
    ? {
        ...overrides.data,
        pagination:
          overrides.data.pagination ?? createPagination(overrides.data.posts),
      }
    : undefined;

  return {
    error: null,
    isLoading: false,
    isError: false,
    isPending: false,
    isSuccess: false,
    status: 'pending',
    fetchStatus: 'idle',
    refetch: vi.fn(),
    ...overrides,
    data,
  } as UsePostsReturn;
}

function createUseCategoriesMock(
  overrides: Partial<UseCategoriesReturn> = {},
): UseCategoriesReturn {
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
  } as UseCategoriesReturn;
}

function createUseAuthMock(
  overrides: Partial<UseAuthReturn> = {},
): UseAuthReturn {
  return {
    user: null,
    status: 'guest',
    setSession: vi.fn(),
    setUser: vi.fn(),
    setStatus: vi.fn(),
    clearSession: vi.fn(),
    ...overrides,
  };
}

function createUseUpdatePostMock(
  overrides: Partial<UseUpdatePostReturn> = {},
): UseUpdatePostReturn {
  return {
    mutate: updateMutateMock,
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
  } as UseUpdatePostReturn;
}

function createUseDeletePostMock(
  overrides: Partial<UseDeletePostReturn> = {},
): UseDeletePostReturn {
  return {
    mutate: deleteMutateMock,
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
  } as UseDeletePostReturn;
}

function createUseTogglePostReactionMock(
  overrides: Partial<UseTogglePostReactionReturn> = {},
): UseTogglePostReactionReturn {
  return {
    mutate: toggleReactionMutateMock,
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

function createUsePostReactionDetailsMock(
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

vi.mock('@tanstack/react-router', () => ({
  useParams: vi.fn(),
  useLocation: vi.fn(),
  useNavigate: () => navigateMock,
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

vi.mock('../../hooks/queries/posts/usePosts', () => ({
  usePosts: vi.fn(),
}));

vi.mock('../../hooks/queries/categories/useCategories', () => ({
  useCategories: vi.fn(),
}));

vi.mock('../../ui/auth/useAuth', () => ({
  useAuth: vi.fn(),
}));

vi.mock('../../hooks/queries/posts/useUpdatePost', () => ({
  useUpdatePost: vi.fn(),
}));

vi.mock('../../hooks/queries/posts/useDeletePost', () => ({
  useDeletePost: vi.fn(),
}));

vi.mock('../../hooks/queries/posts/useTogglePostReaction', () => ({
  useTogglePostReaction: vi.fn(),
}));

vi.mock('../../hooks/queries/posts/usePostReactionDetails', () => ({
  usePostReactionDetails: vi.fn(),
}));

vi.mock('../../hooks/queries/bookmarks/useCreateBookmark', () => ({
  useCreateBookmark: vi.fn(),
}));

vi.mock('../../hooks/queries/bookmarks/useDeleteBookmark', () => ({
  useDeleteBookmark: vi.fn(),
}));

vi.mock('../../hooks/queries/subscriptions/useCreateSubscription', () => ({
  useCreateSubscription: vi.fn(),
}));

vi.mock('../../hooks/queries/subscriptions/useDeleteSubscription', () => ({
  useDeleteSubscription: vi.fn(),
}));

vi.mock('../../hooks/queries/subscriptions/useMarkSubscriptionSeen', () => ({
  useMarkSubscriptionSeen: vi.fn(),
}));

vi.mock('../../ui/feedback/ErrorState', () => ({
  ErrorState: ({
    error,
  }: {
    error: { message?: string; error?: { message?: string } };
  }) => <div>{error.message ?? error.error?.message ?? 'Error'}</div>,
}));

vi.mock('../../ui/feedback/EmptyState', () => ({
  EmptyState: ({ title }: { title: string }) => <div>{title}</div>,
}));

vi.mock('../../ui/navigation/Breadcrumbs', () => ({
  Breadcrumbs: ({ items }: { items: Array<{ label: string }> }) => (
    <nav>
      {items.map((item) => (
        <span key={item.label}>{item.label}</span>
      ))}
    </nav>
  ),
}));

vi.mock('./NewPostForm', () => ({
  NewPostForm: ({ topicId }: { topicId: number }) => (
    <div>NewPostForm topicId={topicId}</div>
  ),
}));

import { useParams } from '@tanstack/react-router';
import { useLocation } from '@tanstack/react-router';
import { usePosts } from '../../hooks/queries/posts/usePosts';
import { useCategories } from '../../hooks/queries/categories/useCategories';

function createUseLocationMock(
  overrides: Partial<UseLocationReturn> = {},
): UseLocationReturn {
  return {
    hash: '',
    href: '/topics/7/posts',
    pathname: '/topics/7/posts',
    search: '',
    searchStr: '',
    state: undefined,
    ...overrides,
  } as UseLocationReturn;
}

describe('PostsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useRealTimers();
    HTMLElement.prototype.scrollIntoView = scrollIntoViewMock;
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(
      (callback: FrameRequestCallback) => {
        callback(0);
        return 1;
      },
    );
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});
    vi.mocked(useParams).mockReturnValue({ topicId: '7' } as never);
    vi.mocked(useLocation).mockReturnValue(createUseLocationMock());
    vi.mocked(useAuth).mockReturnValue(createUseAuthMock());
    vi.mocked(useUpdatePost).mockReturnValue(createUseUpdatePostMock());
    vi.mocked(useDeletePost).mockReturnValue(createUseDeletePostMock());
    vi.mocked(useTogglePostReaction).mockReturnValue(
      createUseTogglePostReactionMock(),
    );
    vi.mocked(usePostReactionDetails).mockReturnValue(
      createUsePostReactionDetailsMock(),
    );
    vi.mocked(useCreateBookmark).mockReturnValue(
      createMutationMock<UseCreateBookmarkReturn>(createBookmarkMutateMock),
    );
    vi.mocked(useDeleteBookmark).mockReturnValue(
      createMutationMock<UseDeleteBookmarkReturn>(deleteBookmarkMutateMock),
    );
    vi.mocked(useCreateSubscription).mockReturnValue(
      createMutationMock<UseCreateSubscriptionReturn>(
        createSubscriptionMutateMock,
      ),
    );
    vi.mocked(useDeleteSubscription).mockReturnValue(
      createMutationMock<UseDeleteSubscriptionReturn>(
        deleteSubscriptionMutateMock,
      ),
    );
    vi.mocked(useMarkSubscriptionSeen).mockReturnValue(
      createMutationMock<UseMarkSubscriptionSeenReturn>(
        markSubscriptionSeenMutateMock,
      ),
    );
    vi.mocked(useCategories).mockReturnValue(
      createUseCategoriesMock({
        data: [{ id: 3, name: 'General' }],
        isSuccess: true,
        status: 'success',
      }),
    );
  });

  it('renders invalid topic id message when route param is not a number', () => {
    vi.mocked(useParams).mockReturnValue({ topicId: 'abc' } as never);
    vi.mocked(usePosts).mockReturnValue(createUsePostsMock());

    render(<PostsPage />);

    expect(screen.getByText('Invalid topic id.')).toBeInTheDocument();
  });

  it('renders empty state and guest reply notice when topic has no posts', () => {
    vi.mocked(usePosts).mockReturnValue(
      createUsePostsMock({
        data: {
          topic: {
            id: 7,
            title: 'Welcome',
            category_id: 3,
            can_delete: false,
          },
          posts: [],
        },
        isSuccess: true,
        status: 'success',
      }),
    );

    render(<PostsPage />);

    expect(screen.getByText('No posts yet.')).toBeInTheDocument();
    expect(screen.getByText('Sign in to add a reply.')).toBeInTheDocument();
  });

  it('renders empty state and add reply form for authenticated user with no posts', () => {
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        status: 'authenticated',
        user: { id: 1, email: 'test@example.com', username: 'tester' },
      }),
    );
    vi.mocked(usePosts).mockReturnValue(
      createUsePostsMock({
        data: {
          topic: {
            id: 7,
            title: 'Welcome',
            category_id: 3,
            can_delete: false,
          },
          posts: [],
        },
        isSuccess: true,
        status: 'success',
      }),
    );

    render(<PostsPage />);

    expect(screen.getByText('No posts yet.')).toBeInTheDocument();
    expect(screen.getByText('Add a reply')).toBeInTheDocument();
    expect(screen.getByText('NewPostForm topicId=7')).toBeInTheDocument();
  });

  it('renders posts normally when topic has items', () => {
    vi.mocked(usePosts).mockReturnValue(
      createUsePostsMock({
        data: {
          topic: {
            id: 7,
            title: 'Welcome',
            category_id: 3,
            can_delete: false,
          },
          posts: [createPost(), createPost({ id: 2, body: 'Second post' })],
        },
        isSuccess: true,
        status: 'success',
      }),
    );

    render(<PostsPage />);

    expect(screen.getByText('First post')).toBeInTheDocument();
    expect(screen.getByText('Second post')).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'alice' })[0]).toHaveAttribute(
      'href',
      '/users/alice',
    );
  });

  it('shows save and follow actions for authenticated user', async () => {
    const user = userEvent.setup();
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        status: 'authenticated',
        user: { id: 1, email: 'test@example.com', username: 'tester' },
      }),
    );
    vi.mocked(usePosts).mockReturnValue(
      createUsePostsMock({
        data: {
          topic: {
            id: 7,
            title: 'Welcome',
            category_id: 3,
            can_delete: false,
            bookmarked: false,
            can_bookmark: true,
            subscribed: false,
            can_subscribe: true,
          },
          posts: [createPost({ can_bookmark: true })],
        },
        isSuccess: true,
        status: 'success',
      }),
    );

    render(<PostsPage />);

    await user.click(screen.getByRole('button', { name: 'Save topic' }));
    await user.click(screen.getByRole('button', { name: 'Follow topic' }));
    await user.click(screen.getByRole('button', { name: 'Save post' }));

    expect(createBookmarkMutateMock).toHaveBeenCalledWith({
      bookmarkableType: 'Topic',
      bookmarkableId: 7,
    });
    expect(createSubscriptionMutateMock).toHaveBeenCalledWith({
      subscribableType: 'Topic',
      subscribableId: 7,
    });
    expect(createBookmarkMutateMock).toHaveBeenCalledWith({
      bookmarkableType: 'Post',
      bookmarkableId: 1,
    });
  });

  it('renders active saved and following state', () => {
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        status: 'authenticated',
        user: { id: 1, email: 'test@example.com', username: 'tester' },
      }),
    );
    vi.mocked(usePosts).mockReturnValue(
      createUsePostsMock({
        data: {
          topic: {
            id: 7,
            title: 'Welcome',
            category_id: 3,
            can_delete: false,
            bookmarked: true,
            can_bookmark: true,
            subscribed: true,
            can_subscribe: true,
          },
          posts: [createPost({ bookmarked: true, can_bookmark: true })],
        },
        isSuccess: true,
        status: 'success',
      }),
    );

    render(<PostsPage />);

    expect(screen.getByRole('button', { name: 'Saved' })).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Remove bookmark' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Following' }),
    ).toBeInTheDocument();
  });

  it('shows admin badge for admin authors', () => {
    vi.mocked(usePosts).mockReturnValue(
      createUsePostsMock({
        data: {
          topic: {
            id: 7,
            title: 'Welcome',
            category_id: 3,
            can_delete: false,
          },
          posts: [
            createPost({
              author: {
                id: 2,
                username: 'moderator',
                role: 'admin',
              },
            }),
          ],
        },
        isSuccess: true,
        status: 'success',
      }),
    );

    render(<PostsPage />);

    expect(screen.getByText('Admin')).toBeInTheDocument();
  });

  it('does not show admin badge for member authors', () => {
    vi.mocked(usePosts).mockReturnValue(
      createUsePostsMock({
        data: {
          topic: {
            id: 7,
            title: 'Welcome',
            category_id: 3,
            can_delete: false,
          },
          posts: [createPost()],
        },
        isSuccess: true,
        status: 'success',
      }),
    );

    render(<PostsPage />);

    expect(screen.queryByText('Admin')).not.toBeInTheDocument();
  });

  it('renders Edit button only when can_edit is true', () => {
    vi.mocked(usePosts).mockReturnValue(
      createUsePostsMock({
        data: {
          topic: {
            id: 7,
            title: 'Welcome',
            category_id: 3,
            can_delete: false,
          },
          posts: [
            createPost({ id: 1, can_edit: true }),
            createPost({ id: 2, body: 'Second post' }),
          ],
        },
        isSuccess: true,
        status: 'success',
      }),
    );

    render(<PostsPage />);

    expect(
      screen.getByRole('button', { name: 'Edit post' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Delete post' }),
    ).not.toBeInTheDocument();
  });

  it('renders Delete button only when can_delete is true', () => {
    vi.mocked(usePosts).mockReturnValue(
      createUsePostsMock({
        data: {
          topic: {
            id: 7,
            title: 'Welcome',
            category_id: 3,
            can_delete: false,
          },
          posts: [
            createPost({ id: 1, can_delete: true }),
            createPost({ id: 2, body: 'Second post' }),
          ],
        },
        isSuccess: true,
        status: 'success',
      }),
    );

    render(<PostsPage />);

    expect(
      screen.getByRole('button', { name: 'Delete post' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Edit post' }),
    ).not.toBeInTheDocument();
  });

  it('edit flow saves updated body', async () => {
    const user = userEvent.setup();

    vi.mocked(usePosts).mockReturnValue(
      createUsePostsMock({
        data: {
          topic: {
            id: 7,
            title: 'Welcome',
            category_id: 3,
            can_delete: false,
          },
          posts: [createPost({ can_edit: true })],
        },
        isSuccess: true,
        status: 'success',
      }),
    );

    render(<PostsPage />);

    await user.click(screen.getByRole('button', { name: 'Edit post' }));
    await user.clear(screen.getByRole('textbox', { name: 'Edit post 1' }));
    await user.type(
      screen.getByRole('textbox', { name: 'Edit post 1' }),
      'Updated body',
    );
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(updateMutateMock).toHaveBeenCalledWith(
      { postId: 1, body: 'Updated body' },
      expect.objectContaining({ onSuccess: expect.any(Function) }),
    );
  });

  it('cancel edit hides textarea', async () => {
    const user = userEvent.setup();

    vi.mocked(usePosts).mockReturnValue(
      createUsePostsMock({
        data: {
          topic: {
            id: 7,
            title: 'Welcome',
            category_id: 3,
            can_delete: false,
          },
          posts: [createPost({ can_edit: true })],
        },
        isSuccess: true,
        status: 'success',
      }),
    );

    render(<PostsPage />);

    await user.click(screen.getByRole('button', { name: 'Edit post' }));
    expect(
      screen.getByRole('textbox', { name: 'Edit post 1' }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(
      screen.queryByRole('textbox', { name: 'Edit post 1' }),
    ).not.toBeInTheDocument();
  });

  it('delete flow calls mutation when confirmed', async () => {
    const user = userEvent.setup();
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    vi.mocked(usePosts).mockReturnValue(
      createUsePostsMock({
        data: {
          topic: {
            id: 7,
            title: 'Welcome',
            category_id: 3,
            can_delete: false,
          },
          posts: [createPost({ can_delete: true })],
        },
        isSuccess: true,
        status: 'success',
      }),
    );

    render(<PostsPage />);

    await user.click(screen.getByRole('button', { name: 'Delete post' }));

    expect(deleteMutateMock).toHaveBeenCalledWith(1);
  });

  it('delete flow does not call mutation when cancelled', async () => {
    const user = userEvent.setup();
    vi.spyOn(window, 'confirm').mockReturnValue(false);

    vi.mocked(usePosts).mockReturnValue(
      createUsePostsMock({
        data: {
          topic: {
            id: 7,
            title: 'Welcome',
            category_id: 3,
            can_delete: false,
          },
          posts: [createPost({ can_delete: true })],
        },
        isSuccess: true,
        status: 'success',
      }),
    );

    render(<PostsPage />);

    await user.click(screen.getByRole('button', { name: 'Delete post' }));

    expect(deleteMutateMock).not.toHaveBeenCalled();
  });

  it('renders backend forbidden message for edit mutation error', () => {
    vi.mocked(useUpdatePost).mockReturnValue(
      createUseUpdatePostMock({
        error: {
          error: {
            code: 'forbidden',
            message: 'You cannot edit this post',
            details: {},
          },
        } as ApiError,
      }),
    );
    vi.mocked(usePosts).mockReturnValue(
      createUsePostsMock({
        data: {
          topic: {
            id: 7,
            title: 'Welcome',
            category_id: 3,
            can_delete: false,
          },
          posts: [createPost({ can_edit: true })],
        },
        isSuccess: true,
        status: 'success',
      }),
    );

    render(<PostsPage />);

    expect(screen.getByText('You cannot edit this post')).toBeInTheDocument();
    expect(screen.queryByText('Please try again.')).not.toBeInTheDocument();
  });

  it('post with can_react true shows reaction controls', () => {
    vi.mocked(usePosts).mockReturnValue(
      createUsePostsMock({
        data: {
          topic: {
            id: 7,
            title: 'Welcome',
            category_id: 3,
            can_delete: false,
          },
          posts: [createPost({ can_react: true, reaction_score: 2 })],
        },
        isSuccess: true,
        status: 'success',
      }),
    );

    render(<PostsPage />);

    expect(screen.getByLabelText('Post reaction score')).toHaveTextContent(
      'Score 2',
    );
    expect(
      screen.getByRole('button', { name: 'Like post' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Dislike post' }),
    ).toBeInTheDocument();
  });

  it('owner or non-reactable post shows score only', () => {
    vi.mocked(usePosts).mockReturnValue(
      createUsePostsMock({
        data: {
          topic: {
            id: 7,
            title: 'Welcome',
            category_id: 3,
            can_delete: false,
          },
          posts: [createPost({ can_react: false, reaction_score: -1 })],
        },
        isSuccess: true,
        status: 'success',
      }),
    );

    render(<PostsPage />);

    expect(screen.getByLabelText('Post reaction score')).toHaveTextContent(
      'Score -1',
    );
    expect(
      screen.queryByRole('button', { name: 'Like post' }),
    ).not.toBeInTheDocument();
  });

  it('reacted post shows active state', () => {
    vi.mocked(usePosts).mockReturnValue(
      createUsePostsMock({
        data: {
          topic: {
            id: 7,
            title: 'Welcome',
            category_id: 3,
            can_delete: false,
          },
          posts: [createPost({ can_react: true, my_reaction: 'like' })],
        },
        isSuccess: true,
        status: 'success',
      }),
    );

    render(<PostsPage />);

    expect(screen.getByRole('button', { name: 'Like post' })).toHaveClass(
      'bg-emerald-100',
    );
  });

  it('with location.hash = post-<id>, scrolls to the matching post', () => {
    vi.mocked(useLocation).mockReturnValue(
      createUseLocationMock({
        hash: 'post-2',
        href: '/topics/7/posts#post-2',
      }),
    );

    vi.mocked(usePosts).mockReturnValue(
      createUsePostsMock({
        data: {
          topic: {
            id: 7,
            title: 'Welcome',
            category_id: 3,
            can_delete: false,
          },
          posts: [createPost(), createPost({ id: 2, body: 'Second post' })],
        },
        isSuccess: true,
        status: 'success',
      }),
    );

    render(<PostsPage />);

    expect(scrollIntoViewMock).toHaveBeenCalledWith({
      behavior: 'smooth',
      block: 'start',
    });
    expect(document.getElementById('post-2')).toHaveClass('ring-amber-400');
  });

  it('fetches the page from the URL query before highlighting a post', () => {
    vi.mocked(useLocation).mockReturnValue(
      createUseLocationMock({
        hash: 'post-2',
        href: '/topics/7/posts?page=2#post-2',
        search: '?page=2',
        searchStr: '?page=2',
      }),
    );
    vi.mocked(usePosts).mockReturnValue(
      createUsePostsMock({
        data: {
          topic: {
            id: 7,
            title: 'Welcome',
            category_id: 3,
            can_delete: false,
          },
          posts: [createPost({ id: 2, body: 'Second page post' })],
          pagination: {
            page: 2,
            per_page: 20,
            total_pages: 3,
            total_count: 45,
            has_next_page: true,
            has_prev_page: true,
          },
        },
        isSuccess: true,
        status: 'success',
      }),
    );

    render(<PostsPage />);

    expect(usePosts).toHaveBeenCalledWith(7, 2);
    expect(document.getElementById('post-2')).toHaveClass('ring-amber-400');
  });

  it('matching post receives highlight class and removes it after timeout', () => {
    vi.useFakeTimers();
    vi.mocked(useLocation).mockReturnValue(
      createUseLocationMock({
        hash: 'post-2',
        href: '/topics/7/posts#post-2',
      }),
    );

    vi.mocked(usePosts).mockReturnValue(
      createUsePostsMock({
        data: {
          topic: {
            id: 7,
            title: 'Welcome',
            category_id: 3,
            can_delete: false,
          },
          posts: [createPost(), createPost({ id: 2, body: 'Second post' })],
        },
        isSuccess: true,
        status: 'success',
      }),
    );

    render(<PostsPage />);

    expect(document.getElementById('post-2')).toHaveClass('ring-amber-400');

    act(() => {
      vi.advanceTimersByTime(2500);
    });

    expect(document.getElementById('post-2')).not.toHaveClass('ring-amber-400');
  });

  it('does not highlight when hash is invalid', () => {
    vi.mocked(useLocation).mockReturnValue(
      createUseLocationMock({
        hash: 'not-a-post',
        href: '/topics/7/posts#not-a-post',
      }),
    );

    vi.mocked(usePosts).mockReturnValue(
      createUsePostsMock({
        data: {
          topic: {
            id: 7,
            title: 'Welcome',
            category_id: 3,
            can_delete: false,
          },
          posts: [createPost(), createPost({ id: 2, body: 'Second post' })],
        },
        isSuccess: true,
        status: 'success',
      }),
    );

    render(<PostsPage />);

    expect(scrollIntoViewMock).not.toHaveBeenCalled();
    expect(document.querySelector('.ring-amber-400')).toBeNull();
  });

  it('hash for missing post does not call scrollIntoView', () => {
    vi.mocked(useLocation).mockReturnValue(
      createUseLocationMock({
        hash: 'post-99',
        href: '/topics/7/posts#post-99',
      }),
    );

    vi.mocked(usePosts).mockReturnValue(
      createUsePostsMock({
        data: {
          topic: {
            id: 7,
            title: 'Welcome',
            category_id: 3,
            can_delete: false,
          },
          posts: [createPost(), createPost({ id: 2, body: 'Second post' })],
        },
        isSuccess: true,
        status: 'success',
      }),
    );

    render(<PostsPage />);

    expect(screen.getByText('First post')).toBeInTheDocument();
    expect(scrollIntoViewMock).not.toHaveBeenCalled();
    expect(document.querySelector('.ring-amber-400')).toBeNull();
  });
});
