import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { BookmarkItem } from '@forum/shared';
import { ProfileBookmarkSection } from './ProfileBookmarkSection';

const bookmarkItem: BookmarkItem = {
  type: 'Topic',
  id: 7,
  title: 'Saved topic',
  excerpt: null,
  url: '/topics/7/posts',
  bookmarked_at: '2026-05-14T10:00:00Z',
};

describe('ProfileBookmarkSection', () => {
  it('renders empty state', () => {
    render(
      <ProfileBookmarkSection
        isPending={false}
        items={[]}
        onOpenUrl={vi.fn()}
        onUnsave={vi.fn()}
        title="Saved topics"
      />,
    );

    expect(
      screen.getByRole('heading', { name: 'Saved topics' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Nothing saved yet.')).toBeInTheDocument();
  });

  it('renders list state', () => {
    render(
      <ProfileBookmarkSection
        isPending={false}
        items={[bookmarkItem]}
        onOpenUrl={vi.fn()}
        onUnsave={vi.fn()}
        title="Saved topics"
      />,
    );

    expect(screen.getByRole('link', { name: 'Saved topic' })).toHaveAttribute(
      'href',
      '/topics/7/posts',
    );
    expect(screen.queryByText('Nothing saved yet.')).not.toBeInTheDocument();
  });
});
