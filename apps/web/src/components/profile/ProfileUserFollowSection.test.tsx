import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { UserFollow } from '@forum/shared';
import { ProfileUserFollowSection } from './ProfileUserFollowSection';

const userFollow: UserFollow = {
  id: 12,
  username: 'alice',
  role: 'member',
  url: '/users/alice',
  followed_at: '2026-05-14T10:00:00Z',
};

describe('ProfileUserFollowSection', () => {
  it('renders empty state', () => {
    render(
      <ProfileUserFollowSection
        isPending={false}
        items={[]}
        onOpenUrl={vi.fn()}
        onUnfollow={vi.fn()}
        title="Followed users"
      />,
    );

    expect(
      screen.getByRole('heading', { name: 'Followed users' }),
    ).toBeInTheDocument();
    expect(screen.getByText('No followed users yet.')).toBeInTheDocument();
  });

  it('renders list state', () => {
    render(
      <ProfileUserFollowSection
        isPending={false}
        items={[userFollow]}
        onOpenUrl={vi.fn()}
        onUnfollow={vi.fn()}
        title="Followed users"
      />,
    );

    expect(screen.getByRole('link', { name: 'alice' })).toHaveAttribute(
      'href',
      '/users/alice',
    );
    expect(screen.getByText('member')).toBeInTheDocument();
    expect(
      screen.queryByText('No followed users yet.'),
    ).not.toBeInTheDocument();
  });
});
