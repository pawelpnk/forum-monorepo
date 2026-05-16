import type { MouseEvent } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { SubscriptionItem } from '@forum/shared';
import { ProfileSubscriptionItem } from './ProfileSubscriptionItem';

function createSubscriptionItem(
  overrides: Partial<SubscriptionItem> = {},
): SubscriptionItem {
  return {
    type: 'Topic',
    id: 7,
    title: 'Followed topic',
    excerpt: null,
    url: '/topics/7/posts',
    subscribed_at: '2026-05-14T10:00:00Z',
    unread_count: 3,
    last_target_url: '/topics/7/posts#post-9',
    ...overrides,
  };
}

describe('ProfileSubscriptionItem', () => {
  it('renders link and unread count', () => {
    render(
      <ProfileSubscriptionItem
        isPending={false}
        item={createSubscriptionItem()}
        onOpenUrl={vi.fn()}
        onUnfollow={vi.fn()}
      />,
    );

    expect(
      screen.getByRole('link', { name: 'Followed topic' }),
    ).toHaveAttribute('href', '/topics/7/posts#post-9');
    expect(screen.getByText('3 unread')).toBeInTheDocument();
  });

  it('falls back to excerpt or type id for link text', () => {
    const { rerender } = render(
      <ProfileSubscriptionItem
        isPending={false}
        item={createSubscriptionItem({
          excerpt: 'Followed topic excerpt',
          title: null,
        })}
        onOpenUrl={vi.fn()}
        onUnfollow={vi.fn()}
      />,
    );

    expect(
      screen.getByRole('link', { name: 'Followed topic excerpt' }),
    ).toBeInTheDocument();

    rerender(
      <ProfileSubscriptionItem
        isPending={false}
        item={createSubscriptionItem({ excerpt: null, title: null })}
        onOpenUrl={vi.fn()}
        onUnfollow={vi.fn()}
      />,
    );

    expect(screen.getByRole('link', { name: 'Topic #7' })).toBeInTheDocument();
  });

  it('calls link and unfollow callbacks', async () => {
    const user = userEvent.setup();
    const item = createSubscriptionItem();
    const onOpenUrl = vi.fn((event: MouseEvent<HTMLAnchorElement>) => {
      event.preventDefault();
    });
    const onUnfollow = vi.fn();

    render(
      <ProfileSubscriptionItem
        isPending={false}
        item={item}
        onOpenUrl={onOpenUrl}
        onUnfollow={onUnfollow}
      />,
    );

    await user.click(screen.getByRole('link', { name: 'Followed topic' }));
    await user.click(screen.getByRole('button', { name: 'Unfollow' }));

    expect(onOpenUrl).toHaveBeenCalledWith(
      expect.any(Object),
      item.last_target_url,
    );
    expect(onUnfollow).toHaveBeenCalledWith(item);
  });
});
