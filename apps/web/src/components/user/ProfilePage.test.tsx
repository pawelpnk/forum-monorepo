import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ProfilePage } from './ProfilePage';
import { useAuth } from '../../ui/auth/useAuth';
import { useBookmarks } from '../../hooks/queries/bookmarks/useBookmarks';
import { useDeleteBookmark } from '../../hooks/queries/bookmarks/useDeleteBookmark';
import { useSubscriptions } from '../../hooks/queries/subscriptions/useSubscriptions';
import { useDeleteSubscription } from '../../hooks/queries/subscriptions/useDeleteSubscription';
import { useUserFollows } from '../../hooks/queries/userFollows/useUserFollows';
import { useDeleteUserFollow } from '../../hooks/queries/userFollows/useDeleteUserFollow';
import { useUploadAvatar } from '../../hooks/queries/account/useUploadAvatar';
import { useDeleteAvatar } from '../../hooks/queries/account/useDeleteAvatar';

type UseAuthReturn = ReturnType<typeof useAuth>;
type UseBookmarksReturn = ReturnType<typeof useBookmarks>;
type UseSubscriptionsReturn = ReturnType<typeof useSubscriptions>;
type UseUserFollowsReturn = ReturnType<typeof useUserFollows>;
type UseDeleteBookmarkReturn = ReturnType<typeof useDeleteBookmark>;
type UseDeleteSubscriptionReturn = ReturnType<typeof useDeleteSubscription>;
type UseDeleteUserFollowReturn = ReturnType<typeof useDeleteUserFollow>;
type UseUploadAvatarReturn = ReturnType<typeof useUploadAvatar>;
type UseDeleteAvatarReturn = ReturnType<typeof useDeleteAvatar>;

const navigateMock = vi.fn();
const deleteBookmarkMutateMock = vi.fn();
const deleteSubscriptionMutateMock = vi.fn();
const deleteUserFollowMutateMock = vi.fn();

vi.mock('@tanstack/react-router', () => ({
  useNavigate: () => navigateMock,
}));

vi.mock('../../ui/auth/useAuth', () => ({
  useAuth: vi.fn(),
}));

vi.mock('../../ui/auth/AuthenticatedOnly', () => ({
  AuthenticatedOnly: ({ children }: { children: React.ReactNode }) => (
    <>{children}</>
  ),
}));

vi.mock('../../hooks/queries/bookmarks/useBookmarks', () => ({
  useBookmarks: vi.fn(),
}));

vi.mock('../../hooks/queries/bookmarks/useDeleteBookmark', () => ({
  useDeleteBookmark: vi.fn(),
}));

vi.mock('../../hooks/queries/subscriptions/useSubscriptions', () => ({
  useSubscriptions: vi.fn(),
}));

vi.mock('../../hooks/queries/subscriptions/useDeleteSubscription', () => ({
  useDeleteSubscription: vi.fn(),
}));

vi.mock('../../hooks/queries/userFollows/useUserFollows', () => ({
  useUserFollows: vi.fn(),
}));

vi.mock('../../hooks/queries/userFollows/useDeleteUserFollow', () => ({
  useDeleteUserFollow: vi.fn(),
}));

vi.mock('../../hooks/queries/account/useUploadAvatar', () => ({
  useUploadAvatar: vi.fn(),
}));

vi.mock('../../hooks/queries/account/useDeleteAvatar', () => ({
  useDeleteAvatar: vi.fn(),
}));

vi.mock('./EmailTwoFactorSettingsCard', () => ({
  EmailTwoFactorSettingsCard: ({
    user,
  }: {
    user: { email_two_factor_enabled?: boolean };
  }) => (
    <div>
      Email 2FA {user.email_two_factor_enabled ? 'Enabled' : 'Disabled'}
    </div>
  ),
}));

function createUseAuthMock(
  overrides: Partial<UseAuthReturn> = {},
): UseAuthReturn {
  return {
    user: {
      id: 1,
      email: 'test@example.com',
      username: 'tester',
      role: 'member',
      email_two_factor_enabled: false,
    },
    status: 'authenticated',
    setSession: vi.fn(),
    setUser: vi.fn(),
    setStatus: vi.fn(),
    clearSession: vi.fn(),
    ...overrides,
  };
}

function createUseBookmarksMock(
  overrides: Partial<UseBookmarksReturn> = {},
): UseBookmarksReturn {
  return {
    data: {
      topics: [],
      posts: [],
      lounge_posts: [],
      lounge_replies: [],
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
  } as UseBookmarksReturn;
}

function createUseSubscriptionsMock(
  overrides: Partial<UseSubscriptionsReturn> = {},
): UseSubscriptionsReturn {
  return {
    data: {
      topics: [],
      lounge_posts: [],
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
  } as UseSubscriptionsReturn;
}

function createUseUserFollowsMock(
  overrides: Partial<UseUserFollowsReturn> = {},
): UseUserFollowsReturn {
  return {
    data: {
      users: [],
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
  } as UseUserFollowsReturn;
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

describe('ProfilePage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useAuth).mockReturnValue(createUseAuthMock());
    vi.mocked(useBookmarks).mockReturnValue(createUseBookmarksMock());
    vi.mocked(useSubscriptions).mockReturnValue(createUseSubscriptionsMock());
    vi.mocked(useUserFollows).mockReturnValue(createUseUserFollowsMock());
    vi.mocked(useDeleteBookmark).mockReturnValue(
      createMutationMock<UseDeleteBookmarkReturn>(deleteBookmarkMutateMock),
    );
    vi.mocked(useDeleteSubscription).mockReturnValue(
      createMutationMock<UseDeleteSubscriptionReturn>(
        deleteSubscriptionMutateMock,
      ),
    );
    vi.mocked(useDeleteUserFollow).mockReturnValue(
      createMutationMock<UseDeleteUserFollowReturn>(deleteUserFollowMutateMock),
    );
    vi.mocked(useUploadAvatar).mockReturnValue(
      createMutationMock<UseUploadAvatarReturn>(vi.fn()),
    );
    vi.mocked(useDeleteAvatar).mockReturnValue(
      createMutationMock<UseDeleteAvatarReturn>(vi.fn()),
    );
  });

  it('renders profile heading and description', () => {
    render(<ProfilePage />);

    expect(
      screen.getByRole('heading', { name: 'Profile' }),
    ).toBeInTheDocument();

    expect(screen.getByText('Your account details.')).toBeInTheDocument();
  });

  it('renders authenticated user details', () => {
    render(<ProfilePage />);

    expect(screen.getByText('Username')).toBeInTheDocument();
    expect(screen.getByText('tester')).toBeInTheDocument();

    expect(screen.getByText('Email')).toBeInTheDocument();
    expect(screen.getByText('test@example.com')).toBeInTheDocument();
  });

  it('renders security settings', () => {
    render(<ProfilePage />);

    expect(
      screen.getByRole('heading', { name: 'Security' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Email 2FA Disabled')).toBeInTheDocument();
  });

  it('does not render user fields when user is missing', () => {
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        user: null,
      }),
    );

    render(<ProfilePage />);

    expect(
      screen.getByRole('heading', { name: 'Profile' }),
    ).toBeInTheDocument();
    expect(screen.queryByText('Username')).not.toBeInTheDocument();
    expect(screen.queryByText('Email')).not.toBeInTheDocument();
  });

  it('shows saved and followed items', () => {
    vi.mocked(useBookmarks).mockReturnValue(
      createUseBookmarksMock({
        data: {
          topics: [
            {
              type: 'Topic',
              id: 7,
              title: 'Saved topic',
              excerpt: null,
              url: '/topics/7/posts',
              bookmarked_at: '2026-05-14T10:00:00Z',
            },
          ],
          posts: [],
          lounge_posts: [],
          lounge_replies: [],
        },
      }),
    );
    vi.mocked(useSubscriptions).mockReturnValue(
      createUseSubscriptionsMock({
        data: {
          topics: [
            {
              type: 'Topic',
              id: 7,
              title: 'Followed topic',
              excerpt: null,
              url: '/topics/7/posts',
              subscribed_at: '2026-05-14T10:00:00Z',
              unread_count: 3,
              last_target_url: '/topics/7/posts#post-9',
            },
          ],
          lounge_posts: [],
        },
      }),
    );
    vi.mocked(useUserFollows).mockReturnValue(
      createUseUserFollowsMock({
        data: {
          users: [
            {
              id: 12,
              username: 'alice',
              role: 'member',
              url: '/users/alice',
              followed_at: '2026-05-14T10:00:00Z',
            },
          ],
        },
      }),
    );

    render(<ProfilePage />);

    expect(screen.getByText('Saved topics')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Saved topic' })).toHaveAttribute(
      'href',
      '/topics/7/posts',
    );
    expect(screen.getByText('Followed topics')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Followed topic' }),
    ).toHaveAttribute('href', '/topics/7/posts#post-9');
    expect(screen.getByText('3 unread')).toBeInTheDocument();
    expect(screen.getByText('Followed users')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'alice' })).toHaveAttribute(
      'href',
      '/users/alice',
    );
  });

  it('clicking saved and followed item navigates client side', async () => {
    const user = userEvent.setup();
    vi.mocked(useBookmarks).mockReturnValue(
      createUseBookmarksMock({
        data: {
          topics: [
            {
              type: 'Topic',
              id: 7,
              title: 'Saved topic',
              excerpt: null,
              url: '/topics/7/posts',
              bookmarked_at: '2026-05-14T10:00:00Z',
            },
          ],
          posts: [],
          lounge_posts: [],
          lounge_replies: [],
        },
      }),
    );
    vi.mocked(useSubscriptions).mockReturnValue(
      createUseSubscriptionsMock({
        data: {
          topics: [],
          lounge_posts: [
            {
              type: 'LoungePost',
              id: 1,
              title: 'Followed lounge post',
              excerpt: null,
              url: '/lounge/posts/1',
              subscribed_at: '2026-05-14T10:00:00Z',
              unread_count: 1,
              last_target_url: '/lounge/posts/1#lounge-reply-2',
            },
          ],
        },
      }),
    );
    vi.mocked(useUserFollows).mockReturnValue(
      createUseUserFollowsMock({
        data: {
          users: [
            {
              id: 12,
              username: 'alice',
              role: 'member',
              url: '/users/alice',
              followed_at: '2026-05-14T10:00:00Z',
            },
          ],
        },
      }),
    );

    render(<ProfilePage />);

    await user.click(screen.getByRole('link', { name: 'Saved topic' }));
    await user.click(
      screen.getByRole('link', { name: 'Followed lounge post' }),
    );
    await user.click(screen.getByRole('link', { name: 'alice' }));

    expect(navigateMock).toHaveBeenCalledWith({
      to: '/topics/$topicId/posts',
      params: { topicId: '7' },
      hash: undefined,
    });
    expect(navigateMock).toHaveBeenCalledWith({
      to: '/lounge/posts/$loungePostId',
      params: { loungePostId: '1' },
      hash: 'lounge-reply-2',
    });
    expect(navigateMock).toHaveBeenCalledWith({
      to: '/users/$username',
      params: { username: 'alice' },
    });
  });

  it('unsave and unfollow actions call mutations', async () => {
    const user = userEvent.setup();
    vi.mocked(useBookmarks).mockReturnValue(
      createUseBookmarksMock({
        data: {
          topics: [
            {
              type: 'Topic',
              id: 7,
              title: 'Saved topic',
              excerpt: null,
              url: '/topics/7/posts',
              bookmarked_at: '2026-05-14T10:00:00Z',
            },
          ],
          posts: [],
          lounge_posts: [],
          lounge_replies: [],
        },
      }),
    );
    vi.mocked(useSubscriptions).mockReturnValue(
      createUseSubscriptionsMock({
        data: {
          topics: [
            {
              type: 'Topic',
              id: 7,
              title: 'Followed topic',
              excerpt: null,
              url: '/topics/7/posts',
              subscribed_at: '2026-05-14T10:00:00Z',
              unread_count: 0,
              last_target_url: '/topics/7/posts',
            },
          ],
          lounge_posts: [],
        },
      }),
    );
    vi.mocked(useUserFollows).mockReturnValue(
      createUseUserFollowsMock({
        data: {
          users: [
            {
              id: 12,
              username: 'alice',
              role: 'member',
              url: '/users/alice',
              followed_at: '2026-05-14T10:00:00Z',
            },
          ],
        },
      }),
    );

    render(<ProfilePage />);

    await user.click(screen.getByRole('button', { name: 'Unsave' }));
    await user.click(screen.getByRole('button', { name: 'Unfollow' }));
    await user.click(screen.getByRole('button', { name: 'Unfollow user' }));

    expect(deleteBookmarkMutateMock).toHaveBeenCalledWith({
      bookmarkableType: 'Topic',
      bookmarkableId: 7,
    });
    expect(deleteSubscriptionMutateMock).toHaveBeenCalledWith({
      subscribableType: 'Topic',
      subscribableId: 7,
    });
    expect(deleteUserFollowMutateMock).toHaveBeenCalledWith({
      followedId: 12,
    });
  });
});
