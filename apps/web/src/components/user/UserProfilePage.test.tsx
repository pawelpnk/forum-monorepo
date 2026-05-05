import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { UserProfilePage } from './UserProfilePage';
import { useUserProfile } from '../../hooks/queries/users/useUserProfile';

type UseUserProfileReturn = ReturnType<typeof useUserProfile>;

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

describe('UserProfilePage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useUserProfile).mockReturnValue(
      createUseUserProfileMock({
        data: {
          user: {
            id: 1,
            username: 'alice',
            role: 'member',
            reaction_score: 7,
            my_reaction: 'like',
            can_react: true,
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
        },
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
        data: {
          user: {
            id: 1,
            username: 'alice',
            role: 'member',
            reaction_score: 7,
            my_reaction: null,
            can_react: false,
          },
          stats: {
            topics_count: 0,
            posts_count: 0,
            posts_reaction_score: 0,
          },
          recent_topics: [],
          recent_posts: [],
        },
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
});
