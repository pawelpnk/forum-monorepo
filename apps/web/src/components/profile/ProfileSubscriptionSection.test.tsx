import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { SubscriptionItem } from '@forum/shared';
import { ProfileSubscriptionSection } from './ProfileSubscriptionSection';

const subscriptionItem: SubscriptionItem = {
  type: 'Topic',
  id: 7,
  title: 'Followed topic',
  excerpt: null,
  url: '/topics/7/posts',
  subscribed_at: '2026-05-14T10:00:00Z',
  unread_count: 3,
  last_target_url: '/topics/7/posts#post-9',
};

describe('ProfileSubscriptionSection', () => {
  it('renders empty state', () => {
    render(
      <ProfileSubscriptionSection
        isPending={false}
        items={[]}
        onOpenUrl={vi.fn()}
        onUnfollow={vi.fn()}
        title="Followed topics"
      />,
    );

    expect(
      screen.getByRole('heading', { name: 'Followed topics' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Nothing followed yet.')).toBeInTheDocument();
  });

  it('renders list state', () => {
    render(
      <ProfileSubscriptionSection
        isPending={false}
        items={[subscriptionItem]}
        onOpenUrl={vi.fn()}
        onUnfollow={vi.fn()}
        title="Followed topics"
      />,
    );

    expect(
      screen.getByRole('link', { name: 'Followed topic' }),
    ).toHaveAttribute('href', '/topics/7/posts#post-9');
    expect(screen.getByText('3 unread')).toBeInTheDocument();
    expect(screen.queryByText('Nothing followed yet.')).not.toBeInTheDocument();
  });
});
