import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { SearchResult } from '@forum/shared';
import { formatSearchResultDate } from '../../utils/search/search';
import { SearchResultItem } from './SearchResultItem';

const navigateMock = vi.hoisted(() => vi.fn());

vi.mock('@tanstack/react-router', () => ({
  useNavigate: () => navigateMock,
}));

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
  beforeEach(() => {
    vi.clearAllMocks();
  });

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

  it('clicking user result navigates client-side', async () => {
    const user = userEvent.setup();

    renderSearchResultItem({
      ...result,
      type: 'user',
      title: 'pawel',
      url: '/users/pawel',
    });

    await user.click(screen.getByRole('link', { name: 'pawel' }));

    expect(navigateMock).toHaveBeenCalledWith({
      to: '/users/$username',
      params: { username: 'pawel' },
    });
  });

  it('clicking topic result navigates client-side', async () => {
    const user = userEvent.setup();

    renderSearchResultItem({
      ...result,
      type: 'topic',
      title: 'Welcome topic',
      url: '/topics/12/posts',
    });

    await user.click(screen.getByRole('link', { name: 'Welcome topic' }));

    expect(navigateMock).toHaveBeenCalledWith({
      to: '/topics/$topicId/posts',
      params: { topicId: '12' },
      hash: undefined,
    });
  });

  it('clicking forum post result preserves hash', async () => {
    const user = userEvent.setup();

    renderSearchResultItem({
      ...result,
      type: 'forum_post',
      title: 'Post in welcome topic',
      url: '/topics/12/posts#post-45',
    });

    await user.click(
      screen.getByRole('link', { name: 'Post in welcome topic' }),
    );

    expect(navigateMock).toHaveBeenCalledWith({
      to: '/topics/$topicId/posts',
      params: { topicId: '12' },
      hash: 'post-45',
    });
  });

  it('clicking lounge result preserves hash', async () => {
    const user = userEvent.setup();

    renderSearchResultItem();

    await user.click(
      screen.getByRole('link', { name: 'Lounge post by pawel' }),
    );

    expect(navigateMock).toHaveBeenCalledWith({
      to: '/lounge',
      hash: 'lounge-post-1',
    });
  });

  it('clicking lounge thread result uses the thread route', async () => {
    const user = userEvent.setup();

    renderSearchResultItem({
      ...result,
      title: 'Reply in lounge',
      url: '/lounge/posts/4#lounge-reply-8',
    });

    await user.click(screen.getByRole('link', { name: 'Reply in lounge' }));

    expect(navigateMock).toHaveBeenCalledWith({
      to: '/lounge/posts/$loungePostId',
      params: { loungePostId: '4' },
      hash: 'lounge-reply-8',
    });
  });

  it('raw full page reload is not used', () => {
    renderSearchResultItem();

    const link = screen.getByRole('link', { name: 'Lounge post by pawel' });
    const event = new MouseEvent('click', { bubbles: true, cancelable: true });

    link.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(true);
    expect(navigateMock).toHaveBeenCalledWith({
      to: '/lounge',
      hash: 'lounge-post-1',
    });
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
