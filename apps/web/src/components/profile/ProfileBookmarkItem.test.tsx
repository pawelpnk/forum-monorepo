import type { MouseEvent } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { BookmarkItem } from '@forum/shared';
import { ProfileBookmarkItem } from './ProfileBookmarkItem';

function createBookmarkItem(
  overrides: Partial<BookmarkItem> = {},
): BookmarkItem {
  return {
    type: 'Topic',
    id: 7,
    title: 'Saved topic',
    excerpt: 'Saved topic excerpt',
    url: '/topics/7/posts',
    bookmarked_at: '2026-05-14T10:00:00Z',
    ...overrides,
  };
}

describe('ProfileBookmarkItem', () => {
  it('renders title, excerpt, and link', () => {
    render(
      <ProfileBookmarkItem
        isPending={false}
        item={createBookmarkItem()}
        onOpenUrl={vi.fn()}
        onUnsave={vi.fn()}
      />,
    );

    expect(screen.getByRole('link', { name: 'Saved topic' })).toHaveAttribute(
      'href',
      '/topics/7/posts',
    );
    expect(screen.getByText('Saved topic excerpt')).toBeInTheDocument();
  });

  it('falls back to excerpt or type id for link text', () => {
    const { rerender } = render(
      <ProfileBookmarkItem
        isPending={false}
        item={createBookmarkItem({ title: null })}
        onOpenUrl={vi.fn()}
        onUnsave={vi.fn()}
      />,
    );

    expect(
      screen.getByRole('link', { name: 'Saved topic excerpt' }),
    ).toBeInTheDocument();

    rerender(
      <ProfileBookmarkItem
        isPending={false}
        item={createBookmarkItem({ excerpt: null, title: null })}
        onOpenUrl={vi.fn()}
        onUnsave={vi.fn()}
      />,
    );

    expect(screen.getByRole('link', { name: 'Topic #7' })).toBeInTheDocument();
  });

  it('calls link and unsave callbacks', async () => {
    const user = userEvent.setup();
    const item = createBookmarkItem();
    const onOpenUrl = vi.fn((event: MouseEvent<HTMLAnchorElement>) => {
      event.preventDefault();
    });
    const onUnsave = vi.fn();

    render(
      <ProfileBookmarkItem
        isPending={false}
        item={item}
        onOpenUrl={onOpenUrl}
        onUnsave={onUnsave}
      />,
    );

    await user.click(screen.getByRole('link', { name: 'Saved topic' }));
    await user.click(screen.getByRole('button', { name: 'Unsave' }));

    expect(onOpenUrl).toHaveBeenCalledWith(expect.any(Object), item.url);
    expect(onUnsave).toHaveBeenCalledWith(item);
  });
});
