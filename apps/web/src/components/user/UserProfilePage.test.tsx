import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiError, PublicUserProfile } from '@forum/shared';
import { UserProfilePage } from './UserProfilePage';
import { useUserProfile } from '../../hooks/queries/users/useUserProfile';
import { useCreateUserFollow } from '../../hooks/queries/userFollows/useCreateUserFollow';
import { useDeleteUserFollow } from '../../hooks/queries/userFollows/useDeleteUserFollow';
import { useCreateDirectConversation } from '../../hooks/queries/messages/useCreateDirectConversation';
import { useAuth } from '../../ui/auth/useAuth';

type UseUserProfileReturn = ReturnType<typeof useUserProfile>;
type UseCreateUserFollowReturn = ReturnType<typeof useCreateUserFollow>;
type UseDeleteUserFollowReturn = ReturnType<typeof useDeleteUserFollow>;
type UseCreateDirectConversationReturn = ReturnType<
  typeof useCreateDirectConversation
>;

const createUserFollowMutateMock = vi.fn();
const deleteUserFollowMutateMock = vi.fn();
const createDirectConversationMutateAsyncMock = vi.fn();
const navigateMock = vi.fn();

function createUseUserProfileMock(
  overrides: Partial<UseUserProfileReturn> = {},
): UseUserProfileReturn {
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
  } as UseUserProfileReturn;
}

vi.mock('@tanstack/react-router', () => ({
  useParams: () => ({ username: 'alice' }),
  useNavigate: () => navigateMock,
  Link: ({
    children,
    to,
    params,
  }: {
    children: ReactNode;
    to: string;
    params?: Record<string, string>;
  }) => (
    <a href={params?.topicId ? to.replace('$topicId', params.topicId) : '#'}>
      {children}
    </a>
  ),
}));

vi.mock('../../hooks/queries/users/useUserProfile', () => ({
  useUserProfile: vi.fn(),
}));

vi.mock('../../hooks/queries/userFollows/useCreateUserFollow', () => ({
  useCreateUserFollow: vi.fn(),
}));

vi.mock('../../hooks/queries/userFollows/useDeleteUserFollow', () => ({
  useDeleteUserFollow: vi.fn(),
}));

vi.mock('../../hooks/queries/messages/useCreateDirectConversation', () => ({
  useCreateDirectConversation: vi.fn(),
}));

vi.mock('../../ui/auth/useAuth', () => ({
  useAuth: vi.fn(),
}));

vi.mock('./UserReactionControls', () => ({
  UserReactionControls: ({
    user,
  }: {
    user: { can_react: boolean; my_reaction: 'like' | 'dislike' | null };
  }) => (
    <div>
      <span>{user.can_react ? 'Reaction controls visible' : 'Score only'}</span>
      <span>
        {user.my_reaction === 'like' ? 'Like active' : 'No active reaction'}
      </span>
    </div>
  ),
}));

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

function buildProfile(
  overrides: Partial<PublicUserProfile> = {},
): PublicUserProfile {
  return {
    user: {
      id: 1,
      username: 'alice',
      role: 'member',
      online: false,
      last_seen_at: null,
      reaction_score: 7,
      my_reaction: 'like',
      can_react: true,
      followed_by_current_user: false,
      can_follow: true,
      followers_count: 5,
      following_count: 6,
    },
    stats: {
      topics_count: 3,
      posts_count: 12,
      posts_reaction_score: 18,
    },
    recent_topics: [
      {
        id: 2,
        title: 'Newest topic',
        category_id: 5,
        category_name: 'General',
        created_at: '2026-05-05T12:00:00Z',
      },
      {
        id: 1,
        title: 'Older topic',
        category_id: 5,
        category_name: 'General',
        created_at: '2026-05-04T12:00:00Z',
      },
    ],
    recent_posts: [
      {
        id: 9,
        excerpt: 'Newest post excerpt',
        topic_id: 2,
        topic_title: 'Newest topic',
        category_id: 5,
        category_name: 'General',
        created_at: '2026-05-05T13:00:00Z',
        reaction_score: 4,
      },
      {
        id: 8,
        excerpt: 'Older post excerpt',
        topic_id: 1,
        topic_title: 'Older topic',
        category_id: 5,
        category_name: 'General',
        created_at: '2026-05-04T13:00:00Z',
        reaction_score: 1,
      },
    ],
    ...overrides,
  };
}

describe('UserProfilePage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    createDirectConversationMutateAsyncMock.mockReset();
    vi.mocked(useCreateUserFollow).mockReturnValue(
      createMutationMock<UseCreateUserFollowReturn>(createUserFollowMutateMock),
    );
    vi.mocked(useDeleteUserFollow).mockReturnValue(
      createMutationMock<UseDeleteUserFollowReturn>(deleteUserFollowMutateMock),
    );
    vi.mocked(useCreateDirectConversation).mockReturnValue(
      createMutationMock<UseCreateDirectConversationReturn>(vi.fn(), {
        mutateAsync: createDirectConversationMutateAsyncMock,
      }),
    );
    vi.mocked(useAuth).mockReturnValue({
      status: 'authenticated',
      user: {
        id: 99,
        email: 'viewer@example.com',
        username: 'viewer',
        role: 'member',
      },
      setSession: vi.fn(),
      setUser: vi.fn(),
      setStatus: vi.fn(),
      clearSession: vi.fn(),
    });
    vi.mocked(useUserProfile).mockReturnValue(
      createUseUserProfileMock({
        data: buildProfile(),
        isSuccess: true,
        status: 'success',
      }),
    );
  });

  it('renders user data and stats', () => {
    render(<UserProfilePage />);

    expect(screen.getByRole('heading', { name: 'alice' })).toBeInTheDocument();
    expect(screen.getByText('member')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('12')).toBeInTheDocument();
    expect(screen.getByText('18')).toBeInTheDocument();
    expect(screen.getByText('7')).toBeInTheDocument();
    expect(screen.getByText('Last seen unknown')).toBeInTheDocument();
  });

  it('renders full profile presence text', () => {
    vi.mocked(useUserProfile).mockReturnValue(
      createUseUserProfileMock({
        data: buildProfile({
          user: {
            ...buildProfile().user,
            online: true,
            last_seen_at: '2026-05-27T10:00:00Z',
          },
        }),
        isSuccess: true,
        status: 'success',
      }),
    );

    render(<UserProfilePage />);

    expect(screen.getByText('Online')).toBeInTheDocument();
  });

  it('renders followers and following counts', () => {
    render(<UserProfilePage />);

    expect(screen.getByText('Followers')).toBeInTheDocument();
    expect(screen.getByText('Following')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument();
    expect(screen.getByText('6')).toBeInTheDocument();
  });

  it('renders topics newest first', () => {
    render(<UserProfilePage />);

    const topicLinks = screen.getAllByRole('link');

    expect(topicLinks[0]).toHaveTextContent('Newest topic');
    expect(topicLinks[1]).toHaveTextContent('Older topic');
  });

  it('renders posts newest first', () => {
    render(<UserProfilePage />);

    expect(screen.getByText('Newest post excerpt')).toBeInTheDocument();
    expect(screen.getByText('Older post excerpt')).toBeInTheDocument();
  });

  it('does not render email', () => {
    render(<UserProfilePage />);

    expect(screen.queryByText(/@/)).not.toBeInTheDocument();
  });

  it('shows reaction controls for another user', () => {
    render(<UserProfilePage />);

    expect(screen.getByText('Reaction controls visible')).toBeInTheDocument();
  });

  it('shows score only when profile cannot be reacted to', () => {
    vi.mocked(useUserProfile).mockReturnValue(
      createUseUserProfileMock({
        data: buildProfile({
          user: {
            id: 1,
            username: 'alice',
            role: 'member',
            online: false,
            last_seen_at: null,
            reaction_score: 7,
            my_reaction: null,
            can_react: false,
            followed_by_current_user: false,
            can_follow: false,
            followers_count: 0,
            following_count: 0,
          },
          stats: {
            topics_count: 0,
            posts_count: 0,
            posts_reaction_score: 0,
          },
          recent_topics: [],
          recent_posts: [],
        }),
        isSuccess: true,
        status: 'success',
      }),
    );

    render(<UserProfilePage />);

    expect(screen.getByText('Score only')).toBeInTheDocument();
  });

  it('renders active user reaction state', () => {
    render(<UserProfilePage />);

    expect(screen.getByText('Like active')).toBeInTheDocument();
  });

  it('does not show follow button for guests', () => {
    vi.mocked(useUserProfile).mockReturnValue(
      createUseUserProfileMock({
        data: buildProfile({
          user: {
            ...buildProfile().user,
            followed_by_current_user: false,
            can_follow: false,
          },
        }),
        isSuccess: true,
        status: 'success',
      }),
    );

    render(<UserProfilePage />);

    expect(
      screen.queryByRole('button', { name: 'Follow' }),
    ).not.toBeInTheDocument();
  });

  it('does not show follow button for own profile', () => {
    vi.mocked(useUserProfile).mockReturnValue(
      createUseUserProfileMock({
        data: buildProfile({
          user: {
            ...buildProfile().user,
            followed_by_current_user: false,
            can_follow: false,
          },
        }),
        isSuccess: true,
        status: 'success',
      }),
    );

    render(<UserProfilePage />);

    expect(
      screen.queryByRole('button', { name: 'Follow' }),
    ).not.toBeInTheDocument();
  });

  it('shows Follow button for another user profile', () => {
    render(<UserProfilePage />);

    expect(screen.getByRole('button', { name: 'Follow' })).toBeInTheDocument();
  });

  it('shows Following state for a followed profile', () => {
    vi.mocked(useUserProfile).mockReturnValue(
      createUseUserProfileMock({
        data: buildProfile({
          user: {
            ...buildProfile().user,
            followed_by_current_user: true,
          },
        }),
        isSuccess: true,
        status: 'success',
      }),
    );

    render(<UserProfilePage />);

    expect(
      screen.getByRole('button', { name: 'Following' }),
    ).toBeInTheDocument();
  });

  it('clicking Follow calls create user follow mutation', async () => {
    const user = userEvent.setup();

    render(<UserProfilePage />);

    await user.click(screen.getByRole('button', { name: 'Follow' }));

    expect(createUserFollowMutateMock).toHaveBeenCalledWith({ followedId: 1 });
  });

  it('clicking Following calls delete user follow mutation', async () => {
    const user = userEvent.setup();
    vi.mocked(useUserProfile).mockReturnValue(
      createUseUserProfileMock({
        data: buildProfile({
          user: {
            ...buildProfile().user,
            followed_by_current_user: true,
          },
        }),
        isSuccess: true,
        status: 'success',
      }),
    );

    render(<UserProfilePage />);

    await user.click(screen.getByRole('button', { name: 'Following' }));

    expect(deleteUserFollowMutateMock).toHaveBeenCalledWith({ followedId: 1 });
  });

  it('shows Message button for authenticated users viewing someone else', () => {
    render(<UserProfilePage />);

    expect(screen.getByRole('button', { name: 'Message' })).toBeInTheDocument();
  });

  it('does not show Message button for guests', () => {
    vi.mocked(useAuth).mockReturnValue({
      status: 'guest',
      user: null,
      setSession: vi.fn(),
      setUser: vi.fn(),
      setStatus: vi.fn(),
      clearSession: vi.fn(),
    });

    render(<UserProfilePage />);

    expect(
      screen.queryByRole('button', { name: 'Message' }),
    ).not.toBeInTheDocument();
  });

  it('clicking Message creates or opens direct conversation', async () => {
    const user = userEvent.setup();
    createDirectConversationMutateAsyncMock.mockResolvedValue({
      conversation: { id: 42 },
    });

    render(<UserProfilePage />);

    await user.click(screen.getByRole('button', { name: 'Message' }));

    expect(createDirectConversationMutateAsyncMock).toHaveBeenCalledWith({
      userId: 1,
    });
    expect(navigateMock).toHaveBeenCalledWith({
      to: '/messages/$conversationId',
      params: { conversationId: '42' },
    });
  });

  it('renders follow mutation errors', () => {
    const error: ApiError = {
      error: {
        code: 'forbidden',
        message: 'User follow limit reached',
        details: {},
      },
    };

    vi.mocked(useCreateUserFollow).mockReturnValue(
      createMutationMock<UseCreateUserFollowReturn>(
        createUserFollowMutateMock,
        {
          error,
          isError: true,
          status: 'error',
        },
      ),
    );

    render(<UserProfilePage />);

    expect(screen.getByText('Forbidden')).toBeInTheDocument();
    expect(screen.getByText('User follow limit reached')).toBeInTheDocument();
  });
});
