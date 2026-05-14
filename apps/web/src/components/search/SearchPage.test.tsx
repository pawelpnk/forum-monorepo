import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SearchPage } from './SearchPage';
import type { ApiError, SearchResponse } from '@forum/shared';

vi.mock('@forum/shared', () => ({
  isApiError: (value: unknown) => {
    return (
      typeof value === 'object' &&
      value !== null &&
      'error' in value &&
      typeof value.error === 'object' &&
      value.error !== null
    );
  },
  search: vi.fn(),
}));

vi.mock('../../app/api', () => ({
  api: {},
}));

const navigateMock = vi.hoisted(() => vi.fn());

vi.mock('@tanstack/react-router', () => ({
  useNavigate: () => navigateMock,
}));

import { search } from '@forum/shared';

const resultsResponse: SearchResponse = {
  query: 'rails',
  results: [
    {
      type: 'forum_post',
      record_id: 2,
      title: 'Post in Rails topic',
      excerpt: 'A useful Rails post excerpt',
      url: '/topics/1/posts#post-2',
      created_at: '2026-05-10T12:00:00Z',
    },
    {
      type: 'lounge_reply',
      record_id: 3,
      title: 'Reply in lounge post',
      excerpt: null,
      url: '/lounge#lounge-reply-3',
      created_at: '2026-05-11T12:00:00Z',
    },
  ],
};

function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
}

function renderSearchPage() {
  const queryClient = createQueryClient();

  return render(
    <QueryClientProvider client={queryClient}>
      <SearchPage />
    </QueryClientProvider>,
  );
}

describe('SearchPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.history.replaceState(null, '', '/search');
  });

  it('renders title and input', () => {
    renderSearchPage();

    expect(screen.getByRole('heading', { name: 'Search' })).toBeInTheDocument();
    expect(screen.getByLabelText('Search query')).toBeInTheDocument();
  });

  it('query shorter than two characters does not call search', async () => {
    const user = userEvent.setup();

    renderSearchPage();

    await user.type(screen.getByLabelText('Search query'), 'r');

    expect(search).not.toHaveBeenCalled();
    expect(
      screen.getByText('Type at least 2 characters to search.'),
    ).toBeInTheDocument();
  });

  it('valid query calls search', async () => {
    const user = userEvent.setup();

    vi.mocked(search).mockResolvedValue({ query: 'ra', results: [] });

    renderSearchPage();

    await user.type(screen.getByLabelText('Search query'), 'ra');

    await waitFor(() => {
      expect(search).toHaveBeenCalledWith({}, 'ra');
    });
  });

  it('renders loading state', () => {
    vi.mocked(search).mockReturnValue(new Promise<SearchResponse>(() => {}));
    window.history.replaceState(null, '', '/search?q=rails');

    renderSearchPage();

    expect(screen.getByText('Loading search results...')).toBeInTheDocument();
  });

  it('renders empty state', async () => {
    vi.mocked(search).mockResolvedValue({ query: 'rails', results: [] });
    window.history.replaceState(null, '', '/search?q=rails');

    renderSearchPage();

    expect(await screen.findByText('No results found.')).toBeInTheDocument();
  });

  it('renders error state', async () => {
    const error: ApiError = {
      error: {
        code: 'search_unavailable',
        message: 'Search is temporarily unavailable',
        details: {},
      },
    };

    vi.mocked(search).mockRejectedValue(error);
    window.history.replaceState(null, '', '/search?q=rails');

    renderSearchPage();

    expect(await screen.findByText('Search unavailable')).toBeInTheDocument();
    expect(
      screen.getByText('Search is temporarily unavailable'),
    ).toBeInTheDocument();
  });

  it('renders result titles, excerpts, and type labels', async () => {
    vi.mocked(search).mockResolvedValue(resultsResponse);
    window.history.replaceState(null, '', '/search?q=rails');

    renderSearchPage();

    expect(await screen.findByText('Post in Rails topic')).toBeInTheDocument();
    expect(screen.getByText('A useful Rails post excerpt')).toBeInTheDocument();
    expect(screen.getByText('Forum post')).toBeInTheDocument();
    expect(screen.getByText('Lounge reply')).toBeInTheDocument();
  });

  it('result links use returned url including hash', async () => {
    vi.mocked(search).mockResolvedValue(resultsResponse);
    window.history.replaceState(null, '', '/search?q=rails');

    renderSearchPage();

    expect(
      await screen.findByRole('link', { name: 'Post in Rails topic' }),
    ).toHaveAttribute('href', '/topics/1/posts#post-2');
    expect(
      screen.getByRole('link', { name: 'Reply in lounge post' }),
    ).toHaveAttribute('href', '/lounge#lounge-reply-3');
  });
});
