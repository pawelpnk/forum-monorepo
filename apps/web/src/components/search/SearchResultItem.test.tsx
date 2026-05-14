import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { SearchResult } from '@forum/shared';
import { formatSearchResultDate } from '../../utils/search/search';
import { SearchResultItem } from './SearchResultItem';

const result: SearchResult = {
  type: 'lounge_post',
  record_id: 1,
  title: 'Lounge post by pawel',
  excerpt: 'Some example excerpt',
  url: '/lounge#lounge-post-1',
  created_at: '2026-05-14T10:00:00Z',
};

function renderSearchResultItem(searchResult: SearchResult = result) {
  return render(
    <ul>
      <SearchResultItem result={searchResult} />
    </ul>,
  );
}

describe('SearchResultItem', () => {
  it('renders result title', () => {
    renderSearchResultItem();

    expect(screen.getByText('Lounge post by pawel')).toBeInTheDocument();
  });

  it('renders excerpt when present', () => {
    renderSearchResultItem();

    expect(screen.getByText('Some example excerpt')).toBeInTheDocument();
  });

  it('does not render excerpt when null', () => {
    renderSearchResultItem({ ...result, excerpt: null });

    expect(screen.queryByText('Some example excerpt')).not.toBeInTheDocument();
  });

  it('renders readable type label', () => {
    renderSearchResultItem();

    expect(screen.getByText('Lounge post')).toBeInTheDocument();
  });

  it('renders result link with correct href', () => {
    renderSearchResultItem();

    expect(
      screen.getByRole('link', { name: 'Lounge post by pawel' }),
    ).toHaveAttribute('href', '/lounge#lounge-post-1');
  });

  it('renders formatted date', () => {
    const formattedDate = formatSearchResultDate(result.created_at);

    renderSearchResultItem();

    expect(formattedDate).not.toHaveLength(0);
    expect(screen.getByText(formattedDate)).toBeInTheDocument();
  });

  it('renders unknown type fallback', () => {
    renderSearchResultItem({ ...result, type: 'weird_type' });

    expect(screen.getByText('weird_type')).toBeInTheDocument();
  });
});
