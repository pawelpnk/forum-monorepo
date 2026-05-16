import type { MouseEvent } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { UserFollow } from '@forum/shared';
import { ProfileUserFollowItem } from './ProfileUserFollowItem';

function createUserFollow(overrides: Partial<UserFollow> = {}): UserFollow {
  return {
    id: 12,
    username: 'alice',
    role: 'member',
    url: '/users/alice',
    followed_at: '2026-05-14T10:00:00Z',
    ...overrides,
  };
}

describe('ProfileUserFollowItem', () => {
  it('renders username, role, and link', () => {
    render(
      <ProfileUserFollowItem
        isPending={false}
        item={createUserFollow()}
        onOpenUrl={vi.fn()}
        onUnfollow={vi.fn()}
      />,
    );

    expect(screen.getByRole('link', { name: 'alice' })).toHaveAttribute(
      'href',
      '/users/alice',
    );
    expect(screen.getByText('member')).toBeInTheDocument();
  });

  it('calls link and unfollow callbacks', async () => {
    const user = userEvent.setup();
    const item = createUserFollow();
    const onOpenUrl = vi.fn((event: MouseEvent<HTMLAnchorElement>) => {
      event.preventDefault();
    });
    const onUnfollow = vi.fn();

    render(
      <ProfileUserFollowItem
        isPending={false}
        item={item}
        onOpenUrl={onOpenUrl}
        onUnfollow={onUnfollow}
      />,
    );

    await user.click(screen.getByRole('link', { name: 'alice' }));
    await user.click(screen.getByRole('button', { name: 'Unfollow user' }));

    expect(onOpenUrl).toHaveBeenCalledWith(expect.any(Object), item.url);
    expect(onUnfollow).toHaveBeenCalledWith(item);
  });
});
