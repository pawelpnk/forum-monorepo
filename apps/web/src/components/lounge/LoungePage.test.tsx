import type { ReactNode } from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiError, LoungePost, LoungeReply } from '@forum/shared';
import { LoungePage } from './LoungePage';
import { useAuth } from '../../ui/auth/useAuth';
import { useLoungePosts } from '../../hooks/queries/lounge/useLoungePosts';
import { useLoungeReplies } from '../../hooks/queries/lounge/useLoungeReplies';
import { useCreateLoungePost } from '../../hooks/queries/lounge/useCreateLoungePost';
import { useUpdateLoungePost } from '../../hooks/queries/lounge/useUpdateLoungePost';
import { useDeleteLoungePost } from '../../hooks/queries/lounge/useDeleteLoungePost';
import { useToggleLoungePostReaction } from '../../hooks/queries/lounge/useToggleLoungePostReaction';
import { useCreateLoungeReply } from '../../hooks/queries/lounge/useCreateLoungeReply';
import { useUpdateLoungeReply } from '../../hooks/queries/lounge/useUpdateLoungeReply';
import { useDeleteLoungeReply } from '../../hooks/queries/lounge/useDeleteLoungeReply';
import { useToggleLoungeReplyReaction } from '../../hooks/queries/lounge/useToggleLoungeReplyReaction';
import { useLoungePostReactionDetails } from '../../hooks/queries/lounge/useLoungePostReactionDetails';
import { useLoungeReplyReactionDetails } from '../../hooks/queries/lounge/useLoungeReplyReactionDetails';
import { useCreateBookmark } from '../../hooks/queries/bookmarks/useCreateBookmark';
import { useDeleteBookmark } from '../../hooks/queries/bookmarks/useDeleteBookmark';
import { useCreateSubscription } from '../../hooks/queries/subscriptions/useCreateSubscription';
import { useDeleteSubscription } from '../../hooks/queries/subscriptions/useDeleteSubscription';
import { useMarkSubscriptionSeen } from '../../hooks/queries/subscriptions/useMarkSubscriptionSeen';
import { useLocation } from '@tanstack/react-router';

type UseAuthReturn = ReturnType<typeof useAuth>;
type UseLoungePostsReturn = ReturnType<typeof useLoungePosts>;
type UseLoungeRepliesReturn = ReturnType<typeof useLoungeReplies>;
type UseCreateLoungePostReturn = ReturnType<typeof useCreateLoungePost>;
type UseUpdateLoungePostReturn = ReturnType<typeof useUpdateLoungePost>;
type UseDeleteLoungePostReturn = ReturnType<typeof useDeleteLoungePost>;
type UseToggleLoungePostReactionReturn = ReturnType<
  typeof useToggleLoungePostReaction
>;
type UseCreateLoungeReplyReturn = ReturnType<typeof useCreateLoungeReply>;
type UseUpdateLoungeReplyReturn = ReturnType<typeof useUpdateLoungeReply>;
type UseDeleteLoungeReplyReturn = ReturnType<typeof useDeleteLoungeReply>;
type UseToggleLoungeReplyReactionReturn = ReturnType<
  typeof useToggleLoungeReplyReaction
>;
type UseLoungePostReactionDetailsReturn = ReturnType<
  typeof useLoungePostReactionDetails
>;
type UseLoungeReplyReactionDetailsReturn = ReturnType<
  typeof useLoungeReplyReactionDetails
>;
type UseCreateBookmarkReturn = ReturnType<typeof useCreateBookmark>;
type UseDeleteBookmarkReturn = ReturnType<typeof useDeleteBookmark>;
type UseCreateSubscriptionReturn = ReturnType<typeof useCreateSubscription>;
type UseDeleteSubscriptionReturn = ReturnType<typeof useDeleteSubscription>;
type UseMarkSubscriptionSeenReturn = ReturnType<typeof useMarkSubscriptionSeen>;
type UseLocationReturn = ReturnType<typeof useLocation>;
type LoungePostsData = NonNullable<UseLoungePostsReturn['data']>;
type LoungePostsMockData = Omit<LoungePostsData, 'pagination'> & {
  pagination?: LoungePostsData['pagination'];
};
type UseLoungePostsMockOverrides = Partial<
  Omit<UseLoungePostsReturn, 'data'>
> & {
  data?: LoungePostsMockData;
};

const createPostMutateMock = vi.fn();
const updatePostMutateMock = vi.fn();
const deletePostMutateMock = vi.fn();
const togglePostReactionMutateMock = vi.fn();
const createReplyMutateMock = vi.fn();
const updateReplyMutateMock = vi.fn();
const deleteReplyMutateMock = vi.fn();
const toggleReplyReactionMutateMock = vi.fn();
const createBookmarkMutateMock = vi.fn();
const deleteBookmarkMutateMock = vi.fn();
const createSubscriptionMutateMock = vi.fn();
const deleteSubscriptionMutateMock = vi.fn();
const markSubscriptionSeenMutateMock = vi.fn();
const scrollIntoViewMock = vi.fn();

vi.mock('@tanstack/react-router', () => ({
  useLocation: vi.fn(),
  Link: ({
    children,
    params,
    className,
  }: {
    children: ReactNode;
    params?: Record<string, string>;
    className?: string;
  }) => (
    <a
      href={params?.username ? `/users/${params.username}` : '#'}
      className={className}
    >
      {children}
    </a>
  ),
}));

vi.mock('../../ui/auth/useAuth', () => ({
  useAuth: vi.fn(),
}));

vi.mock('../../hooks/queries/lounge/useLoungePosts', () => ({
  useLoungePosts: vi.fn(),
}));

vi.mock('../../hooks/queries/lounge/useLoungeReplies', () => ({
  useLoungeReplies: vi.fn(),
}));

vi.mock('../../hooks/queries/lounge/useCreateLoungePost', () => ({
  useCreateLoungePost: vi.fn(),
}));

vi.mock('../../hooks/queries/lounge/useUpdateLoungePost', () => ({
  useUpdateLoungePost: vi.fn(),
}));

vi.mock('../../hooks/queries/lounge/useDeleteLoungePost', () => ({
  useDeleteLoungePost: vi.fn(),
}));

vi.mock('../../hooks/queries/lounge/useToggleLoungePostReaction', () => ({
  useToggleLoungePostReaction: vi.fn(),
}));

vi.mock('../../hooks/queries/lounge/useCreateLoungeReply', () => ({
  useCreateLoungeReply: vi.fn(),
}));

vi.mock('../../hooks/queries/lounge/useUpdateLoungeReply', () => ({
  useUpdateLoungeReply: vi.fn(),
}));

vi.mock('../../hooks/queries/lounge/useDeleteLoungeReply', () => ({
  useDeleteLoungeReply: vi.fn(),
}));

vi.mock('../../hooks/queries/lounge/useToggleLoungeReplyReaction', () => ({
  useToggleLoungeReplyReaction: vi.fn(),
}));

vi.mock('../../hooks/queries/lounge/useLoungePostReactionDetails', () => ({
  useLoungePostReactionDetails: vi.fn(),
}));

vi.mock('../../hooks/queries/lounge/useLoungeReplyReactionDetails', () => ({
  useLoungeReplyReactionDetails: vi.fn(),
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

function createLoungeReply(overrides: Partial<LoungeReply> = {}): LoungeReply {
  return {
    id: 10,
    lounge_post_id: 1,
    body: 'First reply',
    created_at: '2026-05-09T10:05:00.000Z',
    author: {
      id: 2,
      username: 'bob',
      role: 'member',
    },
    mentioned_users: [],
    reaction_score: 0,
    my_reaction: null,
    can_react: true,
    can_edit: false,
    can_delete: false,
    bookmarked: false,
    can_bookmark: false,
    ...overrides,
  };
}

function createLoungePost(overrides: Partial<LoungePost> = {}): LoungePost {
  return {
    id: 1,
    body: 'First lounge post',
    created_at: '2026-05-09T10:00:00.000Z',
    author: {
      id: 1,
      username: 'alice',
      role: 'member',
    },
    mentioned_users: [],
    reaction_score: 0,
    my_reaction: null,
    can_react: true,
    can_edit: false,
    can_delete: false,
    bookmarked: false,
    can_bookmark: false,
    subscribed: false,
    can_subscribe: false,
    replies_count: 0,
    ...overrides,
  };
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

function createUseLoungePostsMock(
  overrides: UseLoungePostsMockOverrides = {},
): UseLoungePostsReturn {
  const loungePosts = overrides.data?.lounge_posts ?? [];
  const data = overrides.data
    ? {
        ...overrides.data,
        pagination: overrides.data.pagination ?? {
          next_cursor: loungePosts.at(-1)?.id ?? null,
          has_more: false,
        },
      }
    : {
        lounge_posts: [],
        pagination: {
          next_cursor: null,
          has_more: false,
        },
      };

  return {
    error: null,
    isLoading: false,
    isError: false,
    isPending: false,
    isSuccess: true,
    status: 'success',
    fetchStatus: 'idle',
    fetchNextPage: vi.fn(),
    hasNextPage: false,
    isFetchingNextPage: false,
    refetch: vi.fn(),
    ...overrides,
    data,
  } as UseLoungePostsReturn;
}

function createUseLoungeRepliesMock(
  overrides: Partial<UseLoungeRepliesReturn> = {},
): UseLoungeRepliesReturn {
  return {
    data: { replies: [] },
    error: null,
    isLoading: false,
    isError: false,
    isPending: false,
    isSuccess: true,
    status: 'success',
    fetchStatus: 'idle',
    refetch: vi.fn(),
    ...overrides,
  } as UseLoungeRepliesReturn;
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

function createReactionDetailsMock<T>(overrides: Partial<T> = {}): T {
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
  } as T;
}

function createUseLocationMock(
  overrides: Partial<UseLocationReturn> = {},
): UseLocationReturn {
  return {
    hash: '',
    href: '/lounge',
    pathname: '/lounge',
    search: '',
    searchStr: '',
    state: undefined,
    ...overrides,
  } as UseLocationReturn;
}

describe('LoungePage', () => {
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
    vi.mocked(useLocation).mockReturnValue(createUseLocationMock());
    vi.mocked(useAuth).mockReturnValue(createUseAuthMock());
    vi.mocked(useLoungePosts).mockReturnValue(createUseLoungePostsMock());
    vi.mocked(useLoungeReplies).mockReturnValue(createUseLoungeRepliesMock());
    vi.mocked(useCreateLoungePost).mockReturnValue(
      createMutationMock<UseCreateLoungePostReturn>(createPostMutateMock),
    );
    vi.mocked(useUpdateLoungePost).mockReturnValue(
      createMutationMock<UseUpdateLoungePostReturn>(updatePostMutateMock),
    );
    vi.mocked(useDeleteLoungePost).mockReturnValue(
      createMutationMock<UseDeleteLoungePostReturn>(deletePostMutateMock),
    );
    vi.mocked(useToggleLoungePostReaction).mockReturnValue(
      createMutationMock<UseToggleLoungePostReactionReturn>(
        togglePostReactionMutateMock,
      ),
    );
    vi.mocked(useCreateLoungeReply).mockReturnValue(
      createMutationMock<UseCreateLoungeReplyReturn>(createReplyMutateMock),
    );
    vi.mocked(useUpdateLoungeReply).mockReturnValue(
      createMutationMock<UseUpdateLoungeReplyReturn>(updateReplyMutateMock),
    );
    vi.mocked(useDeleteLoungeReply).mockReturnValue(
      createMutationMock<UseDeleteLoungeReplyReturn>(deleteReplyMutateMock),
    );
    vi.mocked(useToggleLoungeReplyReaction).mockReturnValue(
      createMutationMock<UseToggleLoungeReplyReactionReturn>(
        toggleReplyReactionMutateMock,
      ),
    );
    vi.mocked(useLoungePostReactionDetails).mockReturnValue(
      createReactionDetailsMock<UseLoungePostReactionDetailsReturn>(),
    );
    vi.mocked(useLoungeReplyReactionDetails).mockReturnValue(
      createReactionDetailsMock<UseLoungeReplyReactionDetailsReturn>(),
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
  });

  it('renders title and lounge post list', () => {
    vi.mocked(useLoungePosts).mockReturnValue(
      createUseLoungePostsMock({
        data: { lounge_posts: [createLoungePost()] },
      }),
    );

    render(<LoungePage />);

    expect(screen.getByRole('heading', { name: 'Lounge' })).toBeInTheDocument();
    expect(screen.getByText('First lounge post')).toBeInTheDocument();
  });

  it('waits for auth bootstrap before loading personalized lounge posts', () => {
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({ status: 'bootstrapping' }),
    );

    render(<LoungePage />);

    expect(useLoungePosts).toHaveBeenCalledWith(false);
  });

  it('shows save and follow actions for authenticated user on lounge post', async () => {
    const user = userEvent.setup();
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        status: 'authenticated',
        user: { id: 1, email: 'alice@example.com', username: 'alice' },
      }),
    );
    vi.mocked(useLoungePosts).mockReturnValue(
      createUseLoungePostsMock({
        data: {
          lounge_posts: [
            createLoungePost({ can_bookmark: true, can_subscribe: true }),
          ],
        },
      }),
    );

    render(<LoungePage />);

    await user.click(screen.getByRole('button', { name: 'Save lounge post' }));
    await user.click(screen.getByRole('button', { name: 'Follow post' }));

    expect(createBookmarkMutateMock).toHaveBeenCalledWith({
      bookmarkableType: 'LoungePost',
      bookmarkableId: 1,
    });
    expect(createSubscriptionMutateMock).toHaveBeenCalledWith({
      subscribableType: 'LoungePost',
      subscribableId: 1,
    });
  });

  it('shows active saved and following state for lounge post', () => {
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        status: 'authenticated',
        user: { id: 1, email: 'alice@example.com', username: 'alice' },
      }),
    );
    vi.mocked(useLoungePosts).mockReturnValue(
      createUseLoungePostsMock({
        data: {
          lounge_posts: [
            createLoungePost({
              bookmarked: true,
              can_bookmark: true,
              subscribed: true,
              can_subscribe: true,
            }),
          ],
        },
      }),
    );

    render(<LoungePage />);

    expect(
      screen.getByRole('button', { name: 'Remove bookmark' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Unfollow post' }),
    ).toBeInTheDocument();
  });

  it('shows save action for authenticated user on lounge reply', async () => {
    const user = userEvent.setup();
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        status: 'authenticated',
        user: { id: 1, email: 'alice@example.com', username: 'alice' },
      }),
    );
    vi.mocked(useLoungePosts).mockReturnValue(
      createUseLoungePostsMock({
        data: { lounge_posts: [createLoungePost({ replies_count: 1 })] },
      }),
    );
    vi.mocked(useLoungeReplies).mockReturnValue(
      createUseLoungeRepliesMock({
        data: { replies: [createLoungeReply({ can_bookmark: true })] },
      }),
    );

    render(<LoungePage />);

    await user.click(screen.getByRole('button', { name: 'Show 1 reply' }));
    await user.click(screen.getByRole('button', { name: 'Save reply' }));

    expect(createBookmarkMutateMock).toHaveBeenCalledWith({
      bookmarkableType: 'LoungeReply',
      bookmarkableId: 10,
    });
  });

  it('guest sees sign-in notice and no create form', () => {
    render(<LoungePage />);

    expect(
      screen.getByText('Sign in to create a lounge post.'),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('textbox', { name: 'Create lounge post' }),
    ).not.toBeInTheDocument();
  });

  it('authenticated user sees create form', () => {
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        status: 'authenticated',
        user: { id: 1, email: 'alice@example.com', username: 'alice' },
      }),
    );

    render(<LoungePage />);

    expect(
      screen.getByRole('textbox', { name: 'Create lounge post' }),
    ).toBeInTheDocument();
  });

  it('create lounge post mutation is called', async () => {
    const user = userEvent.setup();
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        status: 'authenticated',
        user: { id: 1, email: 'alice@example.com', username: 'alice' },
      }),
    );

    render(<LoungePage />);

    await user.type(
      screen.getByRole('textbox', { name: 'Create lounge post' }),
      'A fresh thought',
    );
    await user.click(screen.getByRole('button', { name: 'Post' }));

    expect(createPostMutateMock).toHaveBeenCalledWith(
      'A fresh thought',
      expect.objectContaining({ onSuccess: expect.any(Function) }),
    );
  });

  it('renders lounge posts newest first', () => {
    vi.mocked(useLoungePosts).mockReturnValue(
      createUseLoungePostsMock({
        data: {
          lounge_posts: [
            createLoungePost({ id: 2, body: 'Newest post' }),
            createLoungePost({ id: 1, body: 'Older post' }),
          ],
        },
      }),
    );

    render(<LoungePage />);

    const posts = screen.getAllByText(/post$/);

    expect(posts[0]).toHaveTextContent('Newest post');
    expect(posts[1]).toHaveTextContent('Older post');
  });

  it('does not render replies by default', () => {
    vi.mocked(useLoungePosts).mockReturnValue(
      createUseLoungePostsMock({
        data: {
          lounge_posts: [
            createLoungePost({
              id: 1,
              body: 'Parent one',
              replies_count: 1,
            }),
          ],
        },
      }),
    );
    vi.mocked(useLoungeReplies).mockReturnValue(
      createUseLoungeRepliesMock({
        data: { replies: [createLoungeReply({ body: 'Reply under one' })] },
      }),
    );

    render(<LoungePage />);

    expect(screen.queryByText('Reply under one')).not.toBeInTheDocument();
  });

  it('Show replies button displays replies_count', () => {
    vi.mocked(useLoungePosts).mockReturnValue(
      createUseLoungePostsMock({
        data: {
          lounge_posts: [createLoungePost({ id: 1, replies_count: 2 })],
        },
      }),
    );

    render(<LoungePage />);

    expect(screen.getByText('Replies (2)')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Show 2 replies' }),
    ).toBeInTheDocument();
  });

  it('clicking Show replies enables the replies query for that post', async () => {
    const user = userEvent.setup();
    vi.mocked(useLoungePosts).mockReturnValue(
      createUseLoungePostsMock({
        data: {
          lounge_posts: [createLoungePost({ id: 1, replies_count: 1 })],
        },
      }),
    );

    render(<LoungePage />);

    await user.click(screen.getByRole('button', { name: 'Show 1 reply' }));

    expect(useLoungeReplies).toHaveBeenCalledWith(1, true);
  });

  it('renders expanded replies under the correct post', async () => {
    const user = userEvent.setup();
    vi.mocked(useLoungePosts).mockReturnValue(
      createUseLoungePostsMock({
        data: {
          lounge_posts: [
            createLoungePost({
              id: 1,
              body: 'Parent one',
              replies_count: 1,
            }),
            createLoungePost({
              id: 2,
              body: 'Parent two',
              replies_count: 1,
            }),
          ],
        },
      }),
    );
    vi.mocked(useLoungeReplies).mockImplementation((loungePostId, enabled) =>
      createUseLoungeRepliesMock({
        data: {
          replies:
            enabled && loungePostId === 1
              ? [createLoungeReply({ body: 'Reply under one' })]
              : [
                  createLoungeReply({
                    id: 20,
                    lounge_post_id: 2,
                    body: 'Reply under two',
                  }),
                ],
        },
      }),
    );

    render(<LoungePage />);

    const firstPost = document.getElementById('lounge-post-1');
    const secondPost = document.getElementById('lounge-post-2');

    expect(firstPost).not.toBeNull();
    expect(secondPost).not.toBeNull();

    await user.click(
      within(firstPost as HTMLElement).getByRole('button', {
        name: 'Show 1 reply',
      }),
    );

    expect(
      within(firstPost as HTMLElement).getByText('Reply under one'),
    ).toBeInTheDocument();
    expect(
      within(secondPost as HTMLElement).queryByText('Reply under two'),
    ).not.toBeInTheDocument();
  });

  it('Hide replies hides the expanded replies', async () => {
    const user = userEvent.setup();
    vi.mocked(useLoungePosts).mockReturnValue(
      createUseLoungePostsMock({
        data: {
          lounge_posts: [createLoungePost({ id: 1, replies_count: 1 })],
        },
      }),
    );
    vi.mocked(useLoungeReplies).mockReturnValue(
      createUseLoungeRepliesMock({
        data: { replies: [createLoungeReply({ body: 'Reply under one' })] },
      }),
    );

    render(<LoungePage />);

    await user.click(screen.getByRole('button', { name: 'Show 1 reply' }));
    await user.click(screen.getByRole('button', { name: 'Hide replies' }));

    expect(screen.queryByText('Reply under one')).not.toBeInTheDocument();
  });

  it('shows a loading state while replies load', async () => {
    const user = userEvent.setup();
    vi.mocked(useLoungePosts).mockReturnValue(
      createUseLoungePostsMock({
        data: {
          lounge_posts: [createLoungePost({ id: 1, replies_count: 1 })],
        },
      }),
    );
    vi.mocked(useLoungeReplies).mockImplementation((_loungePostId, enabled) =>
      createUseLoungeRepliesMock({
        isLoading: enabled,
        isPending: enabled,
        status: enabled ? 'pending' : 'success',
      }),
    );

    render(<LoungePage />);

    await user.click(screen.getByRole('button', { name: 'Show 1 reply' }));

    expect(screen.getByText('Loading replies...')).toBeInTheDocument();
  });

  it('shows an error state when replies fail to load', async () => {
    const user = userEvent.setup();
    const error: ApiError = {
      error: {
        code: 'not_found',
        message: 'Replies could not be loaded',
        details: {},
      },
    };

    vi.mocked(useLoungePosts).mockReturnValue(
      createUseLoungePostsMock({
        data: {
          lounge_posts: [createLoungePost({ id: 1, replies_count: 1 })],
        },
      }),
    );
    vi.mocked(useLoungeReplies).mockImplementation((_loungePostId, enabled) =>
      createUseLoungeRepliesMock({
        data: undefined,
        error: enabled ? error : null,
        isError: enabled,
        status: enabled ? 'error' : 'success',
      }),
    );

    render(<LoungePage />);

    await user.click(screen.getByRole('button', { name: 'Show 1 reply' }));

    expect(screen.getByText('Replies could not be loaded')).toBeInTheDocument();
  });

  it('zero replies does not show Show replies button', () => {
    vi.mocked(useLoungePosts).mockReturnValue(
      createUseLoungePostsMock({
        data: { lounge_posts: [createLoungePost({ replies_count: 0 })] },
      }),
    );

    render(<LoungePage />);

    expect(screen.getByText('Replies (0)')).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Show .* replies?/ }),
    ).not.toBeInTheDocument();
  });

  it('reply form remains independent from replies expansion', async () => {
    const user = userEvent.setup();
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        status: 'authenticated',
        user: { id: 1, email: 'alice@example.com', username: 'alice' },
      }),
    );
    vi.mocked(useLoungePosts).mockReturnValue(
      createUseLoungePostsMock({
        data: {
          lounge_posts: [createLoungePost({ id: 7, replies_count: 1 })],
        },
      }),
    );

    render(<LoungePage />);

    await user.click(screen.getByRole('button', { name: 'Show 1 reply' }));

    expect(
      screen.queryByRole('textbox', { name: 'Reply to lounge post 7' }),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Reply' }));

    expect(
      screen.getByRole('textbox', { name: 'Reply to lounge post 7' }),
    ).toBeInTheDocument();
  });

  it('reply form is not visible by default', () => {
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        status: 'authenticated',
        user: { id: 1, email: 'alice@example.com', username: 'alice' },
      }),
    );
    vi.mocked(useLoungePosts).mockReturnValue(
      createUseLoungePostsMock({
        data: { lounge_posts: [createLoungePost({ id: 7 })] },
      }),
    );

    render(<LoungePage />);

    expect(
      screen.queryByRole('textbox', { name: 'Reply to lounge post 7' }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reply' })).toBeInTheDocument();
  });

  it('clicking Reply shows the form for that post', async () => {
    const user = userEvent.setup();
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        status: 'authenticated',
        user: { id: 1, email: 'alice@example.com', username: 'alice' },
      }),
    );
    vi.mocked(useLoungePosts).mockReturnValue(
      createUseLoungePostsMock({
        data: { lounge_posts: [createLoungePost({ id: 7 })] },
      }),
    );

    render(<LoungePage />);

    await user.click(screen.getByRole('button', { name: 'Reply' }));

    expect(
      screen.getByRole('textbox', { name: 'Reply to lounge post 7' }),
    ).toBeInTheDocument();
  });

  it('clicking Reply for one post does not show the form for another post', async () => {
    const user = userEvent.setup();
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        status: 'authenticated',
        user: { id: 1, email: 'alice@example.com', username: 'alice' },
      }),
    );
    vi.mocked(useLoungePosts).mockReturnValue(
      createUseLoungePostsMock({
        data: {
          lounge_posts: [
            createLoungePost({ id: 1, body: 'Parent one' }),
            createLoungePost({ id: 2, body: 'Parent two' }),
          ],
        },
      }),
    );

    render(<LoungePage />);

    const firstPost = document.getElementById('lounge-post-1');
    const secondPost = document.getElementById('lounge-post-2');

    expect(firstPost).not.toBeNull();
    expect(secondPost).not.toBeNull();

    await user.click(
      within(firstPost as HTMLElement).getByRole('button', { name: 'Reply' }),
    );

    expect(
      within(firstPost as HTMLElement).getByRole('textbox', {
        name: 'Reply to lounge post 1',
      }),
    ).toBeInTheDocument();
    expect(
      within(secondPost as HTMLElement).queryByRole('textbox', {
        name: 'Reply to lounge post 2',
      }),
    ).not.toBeInTheDocument();
  });

  it('Cancel hides the reply form', async () => {
    const user = userEvent.setup();
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        status: 'authenticated',
        user: { id: 1, email: 'alice@example.com', username: 'alice' },
      }),
    );
    vi.mocked(useLoungePosts).mockReturnValue(
      createUseLoungePostsMock({
        data: { lounge_posts: [createLoungePost({ id: 7 })] },
      }),
    );

    render(<LoungePage />);

    await user.click(screen.getByRole('button', { name: 'Reply' }));
    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(
      screen.queryByRole('textbox', { name: 'Reply to lounge post 7' }),
    ).not.toBeInTheDocument();
  });

  it('create reply mutation is called for the correct post', async () => {
    const user = userEvent.setup();
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        status: 'authenticated',
        user: { id: 1, email: 'alice@example.com', username: 'alice' },
      }),
    );
    vi.mocked(useLoungePosts).mockReturnValue(
      createUseLoungePostsMock({
        data: { lounge_posts: [createLoungePost({ id: 7 })] },
      }),
    );

    render(<LoungePage />);

    await user.click(screen.getByRole('button', { name: 'Reply' }));
    await user.type(
      screen.getByRole('textbox', { name: 'Reply to lounge post 7' }),
      'Reply body',
    );
    await user.click(screen.getByRole('button', { name: 'Post reply' }));

    expect(createReplyMutateMock).toHaveBeenCalledWith(
      { loungePostId: 7, body: 'Reply body' },
      expect.objectContaining({ onSuccess: expect.any(Function) }),
    );
  });

  it('successful reply submit hides the form and expands replies', async () => {
    const user = userEvent.setup();
    createReplyMutateMock.mockImplementation(
      (_variables: unknown, options?: { onSuccess?: () => void }) => {
        options?.onSuccess?.();
      },
    );
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        status: 'authenticated',
        user: { id: 1, email: 'alice@example.com', username: 'alice' },
      }),
    );
    vi.mocked(useLoungePosts).mockReturnValue(
      createUseLoungePostsMock({
        data: { lounge_posts: [createLoungePost({ id: 7 })] },
      }),
    );

    render(<LoungePage />);

    await user.click(screen.getByRole('button', { name: 'Reply' }));
    await user.type(
      screen.getByRole('textbox', { name: 'Reply to lounge post 7' }),
      'Reply body',
    );
    await user.click(screen.getByRole('button', { name: 'Post reply' }));

    expect(
      screen.queryByRole('textbox', { name: 'Reply to lounge post 7' }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Hide replies' }),
    ).toBeInTheDocument();
    expect(useLoungeReplies).toHaveBeenCalledWith(7, true);
  });

  it('guest does not see reply form by default', () => {
    vi.mocked(useLoungePosts).mockReturnValue(
      createUseLoungePostsMock({
        data: { lounge_posts: [createLoungePost({ id: 7 })] },
      }),
    );

    render(<LoungePage />);

    expect(screen.getByText('Sign in to reply.')).toBeInTheDocument();
    expect(
      screen.queryByRole('textbox', { name: 'Reply to lounge post 7' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Reply' }),
    ).not.toBeInTheDocument();
  });

  it('edit lounge post flow saves updated body', async () => {
    const user = userEvent.setup();
    vi.mocked(useLoungePosts).mockReturnValue(
      createUseLoungePostsMock({
        data: { lounge_posts: [createLoungePost({ can_edit: true })] },
      }),
    );

    render(<LoungePage />);

    await user.click(screen.getByRole('button', { name: 'Edit lounge post' }));
    await user.clear(
      screen.getByRole('textbox', { name: 'Edit lounge post 1' }),
    );
    await user.type(
      screen.getByRole('textbox', { name: 'Edit lounge post 1' }),
      'Updated lounge post',
    );
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(updatePostMutateMock).toHaveBeenCalledWith(
      { loungePostId: 1, body: 'Updated lounge post' },
      expect.objectContaining({ onSuccess: expect.any(Function) }),
    );
  });

  it('edit lounge reply flow saves updated body', async () => {
    const user = userEvent.setup();
    vi.mocked(useLoungePosts).mockReturnValue(
      createUseLoungePostsMock({
        data: {
          lounge_posts: [createLoungePost({ replies_count: 1 })],
        },
      }),
    );
    vi.mocked(useLoungeReplies).mockReturnValue(
      createUseLoungeRepliesMock({
        data: { replies: [createLoungeReply({ can_edit: true })] },
      }),
    );

    render(<LoungePage />);

    await user.click(screen.getByRole('button', { name: 'Show 1 reply' }));
    await user.click(screen.getByRole('button', { name: 'Edit reply' }));
    await user.clear(
      screen.getByRole('textbox', { name: 'Edit lounge reply 10' }),
    );
    await user.type(
      screen.getByRole('textbox', { name: 'Edit lounge reply 10' }),
      'Updated reply',
    );
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(updateReplyMutateMock).toHaveBeenCalledWith(
      { loungePostId: 1, replyId: 10, body: 'Updated reply' },
      expect.objectContaining({ onSuccess: expect.any(Function) }),
    );
  });

  it('delete lounge post confirm true calls mutation', async () => {
    const user = userEvent.setup();
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    vi.mocked(useLoungePosts).mockReturnValue(
      createUseLoungePostsMock({
        data: { lounge_posts: [createLoungePost({ can_delete: true })] },
      }),
    );

    render(<LoungePage />);

    await user.click(
      screen.getByRole('button', { name: 'Delete lounge post' }),
    );

    expect(deletePostMutateMock).toHaveBeenCalledWith(1);
  });

  it('delete lounge post confirm false does not call mutation', async () => {
    const user = userEvent.setup();
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    vi.mocked(useLoungePosts).mockReturnValue(
      createUseLoungePostsMock({
        data: { lounge_posts: [createLoungePost({ can_delete: true })] },
      }),
    );

    render(<LoungePage />);

    await user.click(
      screen.getByRole('button', { name: 'Delete lounge post' }),
    );

    expect(deletePostMutateMock).not.toHaveBeenCalled();
  });

  it('delete lounge reply confirm true calls mutation', async () => {
    const user = userEvent.setup();
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    vi.mocked(useLoungePosts).mockReturnValue(
      createUseLoungePostsMock({
        data: {
          lounge_posts: [createLoungePost({ replies_count: 1 })],
        },
      }),
    );
    vi.mocked(useLoungeReplies).mockReturnValue(
      createUseLoungeRepliesMock({
        data: { replies: [createLoungeReply({ can_delete: true })] },
      }),
    );

    render(<LoungePage />);

    await user.click(screen.getByRole('button', { name: 'Show 1 reply' }));
    await user.click(screen.getByRole('button', { name: 'Delete reply' }));

    expect(deleteReplyMutateMock).toHaveBeenCalledWith({
      loungePostId: 1,
      replyId: 10,
    });
  });

  it('delete lounge reply confirm false does not call mutation', async () => {
    const user = userEvent.setup();
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    vi.mocked(useLoungePosts).mockReturnValue(
      createUseLoungePostsMock({
        data: {
          lounge_posts: [createLoungePost({ replies_count: 1 })],
        },
      }),
    );
    vi.mocked(useLoungeReplies).mockReturnValue(
      createUseLoungeRepliesMock({
        data: { replies: [createLoungeReply({ can_delete: true })] },
      }),
    );

    render(<LoungePage />);

    await user.click(screen.getByRole('button', { name: 'Show 1 reply' }));
    await user.click(screen.getByRole('button', { name: 'Delete reply' }));

    expect(deleteReplyMutateMock).not.toHaveBeenCalled();
  });

  it('reactions on lounge post call the correct mutation', async () => {
    const user = userEvent.setup();
    vi.mocked(useLoungePosts).mockReturnValue(
      createUseLoungePostsMock({
        data: { lounge_posts: [createLoungePost({ can_react: true })] },
      }),
    );

    render(<LoungePage />);

    await user.click(screen.getByRole('button', { name: 'Like lounge post' }));

    expect(togglePostReactionMutateMock).toHaveBeenCalledWith({
      loungePostId: 1,
      kind: 'like',
    });
  });

  it('lounge post renders View reactions button', () => {
    vi.mocked(useLoungePosts).mockReturnValue(
      createUseLoungePostsMock({
        data: { lounge_posts: [createLoungePost()] },
      }),
    );

    render(<LoungePage />);

    expect(
      screen.getByRole('button', { name: 'View reactions' }),
    ).toBeInTheDocument();
  });

  it('clicking lounge post View reactions opens modal', async () => {
    const user = userEvent.setup();
    vi.mocked(useLoungePosts).mockReturnValue(
      createUseLoungePostsMock({
        data: { lounge_posts: [createLoungePost()] },
      }),
    );

    render(<LoungePage />);

    await user.click(screen.getByRole('button', { name: 'View reactions' }));

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Reactions')).toBeInTheDocument();
  });

  it('reactions on lounge reply call the correct mutation', async () => {
    const user = userEvent.setup();
    vi.mocked(useLoungePosts).mockReturnValue(
      createUseLoungePostsMock({
        data: {
          lounge_posts: [
            createLoungePost({
              can_react: false,
              replies_count: 1,
            }),
          ],
        },
      }),
    );
    vi.mocked(useLoungeReplies).mockReturnValue(
      createUseLoungeRepliesMock({
        data: { replies: [createLoungeReply({ can_react: true })] },
      }),
    );

    render(<LoungePage />);

    await user.click(screen.getByRole('button', { name: 'Show 1 reply' }));
    await user.click(screen.getByRole('button', { name: 'Like lounge reply' }));

    expect(toggleReplyReactionMutateMock).toHaveBeenCalledWith({
      loungePostId: 1,
      replyId: 10,
      kind: 'like',
    });
  });

  it('lounge reply renders View reactions button', async () => {
    const user = userEvent.setup();
    vi.mocked(useLoungePosts).mockReturnValue(
      createUseLoungePostsMock({
        data: {
          lounge_posts: [
            createLoungePost({
              can_react: false,
              replies_count: 1,
            }),
          ],
        },
      }),
    );
    vi.mocked(useLoungeReplies).mockReturnValue(
      createUseLoungeRepliesMock({
        data: { replies: [createLoungeReply()] },
      }),
    );

    render(<LoungePage />);

    await user.click(screen.getByRole('button', { name: 'Show 1 reply' }));

    const reply = document.getElementById('lounge-reply-10');

    expect(reply).not.toBeNull();
    expect(
      within(reply as HTMLElement).getByRole('button', {
        name: 'View reactions',
      }),
    ).toBeInTheDocument();
  });

  it('clicking lounge reply View reactions opens modal', async () => {
    const user = userEvent.setup();
    vi.mocked(useLoungePosts).mockReturnValue(
      createUseLoungePostsMock({
        data: {
          lounge_posts: [
            createLoungePost({
              can_react: false,
              replies_count: 1,
            }),
          ],
        },
      }),
    );
    vi.mocked(useLoungeReplies).mockReturnValue(
      createUseLoungeRepliesMock({
        data: { replies: [createLoungeReply()] },
      }),
    );

    render(<LoungePage />);

    await user.click(screen.getByRole('button', { name: 'Show 1 reply' }));

    const reply = document.getElementById('lounge-reply-10');

    expect(reply).not.toBeNull();
    await user.click(
      within(reply as HTMLElement).getByRole('button', {
        name: 'View reactions',
      }),
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Reactions')).toBeInTheDocument();
  });

  it('modal renders likes and dislikes', async () => {
    const user = userEvent.setup();
    vi.mocked(useLoungePosts).mockReturnValue(
      createUseLoungePostsMock({
        data: { lounge_posts: [createLoungePost()] },
      }),
    );

    render(<LoungePage />);

    await user.click(screen.getByRole('button', { name: 'View reactions' }));

    expect(screen.getByText('Likes')).toBeInTheDocument();
    expect(screen.getByText('Dislikes')).toBeInTheDocument();
    const dialog = screen.getByRole('dialog');

    expect(within(dialog).getByRole('link', { name: 'alice' })).toHaveAttribute(
      'href',
      '/users/alice',
    );
    expect(within(dialog).getByRole('link', { name: 'bob' })).toHaveAttribute(
      'href',
      '/users/bob',
    );
  });

  it('modal renders empty states', async () => {
    const user = userEvent.setup();
    vi.mocked(useLoungePostReactionDetails).mockReturnValue(
      createReactionDetailsMock<UseLoungePostReactionDetailsReturn>({
        data: { likes: [], dislikes: [] },
      }),
    );
    vi.mocked(useLoungePosts).mockReturnValue(
      createUseLoungePostsMock({
        data: { lounge_posts: [createLoungePost()] },
      }),
    );

    render(<LoungePage />);

    await user.click(screen.getByRole('button', { name: 'View reactions' }));

    expect(screen.getByText('No likes yet.')).toBeInTheDocument();
    expect(screen.getByText('No dislikes yet.')).toBeInTheDocument();
  });

  it('modal renders error state', async () => {
    const user = userEvent.setup();
    vi.mocked(useLoungePostReactionDetails).mockReturnValue(
      createReactionDetailsMock<UseLoungePostReactionDetailsReturn>({
        data: undefined,
        error: {
          error: {
            code: 'not_found',
            message: 'LoungePost not found',
            details: {},
          },
        } as ApiError,
        isError: true,
        status: 'error',
      }),
    );
    vi.mocked(useLoungePosts).mockReturnValue(
      createUseLoungePostsMock({
        data: { lounge_posts: [createLoungePost()] },
      }),
    );

    render(<LoungePage />);

    await user.click(screen.getByRole('button', { name: 'View reactions' }));

    expect(screen.getByText('LoungePost not found')).toBeInTheDocument();
  });

  it('close button closes modal', async () => {
    const user = userEvent.setup();
    vi.mocked(useLoungePosts).mockReturnValue(
      createUseLoungePostsMock({
        data: { lounge_posts: [createLoungePost()] },
      }),
    );

    render(<LoungePage />);

    await user.click(screen.getByRole('button', { name: 'View reactions' }));
    await user.click(
      screen.getByRole('button', { name: 'Close reactions modal' }),
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('owner cannot see reaction buttons when can_react is false', () => {
    vi.mocked(useLoungePosts).mockReturnValue(
      createUseLoungePostsMock({
        data: { lounge_posts: [createLoungePost({ can_react: false })] },
      }),
    );

    render(<LoungePage />);

    expect(
      screen.getByLabelText('Lounge post reaction score'),
    ).toHaveTextContent('Score 0');
    expect(
      screen.queryByRole('button', { name: 'Like lounge post' }),
    ).not.toBeInTheDocument();
  });

  it('admin badge appears for admin author', () => {
    vi.mocked(useLoungePosts).mockReturnValue(
      createUseLoungePostsMock({
        data: {
          lounge_posts: [
            createLoungePost({
              author: { id: 9, username: 'admin', role: 'admin' },
            }),
          ],
        },
      }),
    );

    render(<LoungePage />);

    expect(screen.getByText('Admin')).toBeInTheDocument();
  });

  it('mentions are highlighted', () => {
    vi.mocked(useLoungePosts).mockReturnValue(
      createUseLoungePostsMock({
        data: {
          lounge_posts: [
            createLoungePost({
              body: 'Hello @alice',
              mentioned_users: [{ id: 1, username: 'alice' }],
            }),
          ],
        },
      }),
    );

    render(<LoungePage />);

    expect(screen.getByRole('link', { name: '@alice' })).toHaveAttribute(
      'href',
      '/users/alice',
    );
    expect(screen.getByText('@alice')).toHaveClass('text-sky-700');
  });

  it('ErrorState renders mutation errors', () => {
    const error: ApiError = {
      error: {
        code: 'validation_error',
        message: 'Body cannot be blank',
        details: {},
      },
    };

    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        status: 'authenticated',
        user: { id: 1, email: 'alice@example.com', username: 'alice' },
      }),
    );
    vi.mocked(useCreateLoungePost).mockReturnValue(
      createMutationMock<UseCreateLoungePostReturn>(createPostMutateMock, {
        error,
        isError: true,
        status: 'error',
      }),
    );

    render(<LoungePage />);

    expect(screen.getByText('Body cannot be blank')).toBeInTheDocument();
  });

  it('scrolls to and highlights hash targets', () => {
    vi.mocked(useLocation).mockReturnValue(
      createUseLocationMock({
        hash: 'lounge-post-1',
        href: '/lounge#lounge-post-1',
      }),
    );
    vi.mocked(useLoungePosts).mockReturnValue(
      createUseLoungePostsMock({
        data: {
          lounge_posts: [createLoungePost()],
        },
      }),
    );

    render(<LoungePage />);

    expect(scrollIntoViewMock).toHaveBeenCalledWith({
      behavior: 'smooth',
      block: 'start',
    });
    expect(document.getElementById('lounge-post-1')).toHaveClass(
      'ring-amber-400',
    );
  });

  it('expands replies before scrolling to lounge reply hash targets', async () => {
    vi.mocked(useLocation).mockReturnValue(
      createUseLocationMock({
        hash: 'lounge-reply-10',
        href: '/lounge#lounge-reply-10',
        state: { loungePostId: 1 },
      }),
    );
    vi.mocked(useLoungePosts).mockReturnValue(
      createUseLoungePostsMock({
        data: {
          lounge_posts: [createLoungePost({ replies_count: 1 })],
        },
      }),
    );
    vi.mocked(useLoungeReplies).mockReturnValue(
      createUseLoungeRepliesMock({
        data: { replies: [createLoungeReply()] },
      }),
    );

    render(<LoungePage />);

    expect(await screen.findByText('First reply')).toBeInTheDocument();
    expect(useLoungeReplies).toHaveBeenCalledWith(1, true);
    expect(scrollIntoViewMock).toHaveBeenCalledWith({
      behavior: 'smooth',
      block: 'start',
    });
    expect(document.getElementById('lounge-reply-10')).toHaveClass(
      'ring-amber-400',
    );
  });
});
