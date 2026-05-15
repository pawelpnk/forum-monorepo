import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { LoungePost } from '@forum/shared';
import { LoungePostContent } from './LoungePostContent';
import { useLoungePostReactionDetails } from '../../hooks/queries/lounge/useLoungePostReactionDetails';

type UseLoungePostReactionDetailsReturn = ReturnType<
  typeof useLoungePostReactionDetails
>;

vi.mock('@tanstack/react-router', () => ({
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

vi.mock('../../hooks/queries/lounge/useLoungePostReactionDetails', () => ({
  useLoungePostReactionDetails: vi.fn(),
}));

function createLoungePost(overrides: Partial<LoungePost> = {}): LoungePost {
  return {
    id: 7,
    body: 'Hello @alice',
    created_at: '2026-05-09T10:00:00.000Z',
    author: {
      id: 1,
      username: 'alice',
      role: 'admin',
    },
    mentioned_users: [{ id: 1, username: 'alice' }],
    reaction_score: 3,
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

describe('LoungePostContent', () => {
  it('renders author, body, meta, and reaction controls', () => {
    vi.mocked(useLoungePostReactionDetails).mockReturnValue({
      data: { likes: [], dislikes: [] },
      error: null,
      isLoading: false,
      isError: false,
      isPending: false,
      isSuccess: true,
      status: 'success',
      fetchStatus: 'idle',
      refetch: vi.fn(),
    } as UseLoungePostReactionDetailsReturn);

    render(
      <LoungePostContent
        error={null}
        isPending={false}
        post={createLoungePost()}
        onToggleReaction={vi.fn()}
      />,
    );

    expect(screen.getByRole('link', { name: 'alice' })).toHaveAttribute(
      'href',
      '/users/alice',
    );
    expect(screen.getByText('Admin')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '@alice' })).toHaveAttribute(
      'href',
      '/users/alice',
    );
    expect(screen.getByText('Lounge post #7')).toBeInTheDocument();
    expect(
      screen.getByLabelText('lounge post reaction score'),
    ).toHaveTextContent('Score 3');
    expect(
      screen.getByRole('button', { name: 'Like lounge post' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'View reactions' }),
    ).toBeInTheDocument();
  });
});
