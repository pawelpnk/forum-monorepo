const typeLabels: Record<string, string> = {
  user: 'User',
  topic: 'Topic',
  forum_post: 'Forum post',
  lounge_post: 'Lounge post',
  lounge_reply: 'Lounge reply',
};

export type SearchResultNavigation =
  | {
      to: '/users/$username';
      params: { username: string };
    }
  | {
      to: '/topics/$topicId/posts';
      params: { topicId: string };
      hash?: string;
    }
  | {
      to: '/lounge';
      hash?: string;
    }
  | {
      to: '/lounge/posts/$loungePostId';
      params: { loungePostId: string };
      hash?: string;
    };

export function getInitialSearchQueryFromUrl() {
  return new URLSearchParams(window.location.search).get('q') ?? '';
}

export function readableSearchResultType(type: string) {
  return typeLabels[type] ?? type;
}

export function formatSearchResultDate(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

export function updateSearchQueryParam(query: string) {
  const url = new URL(window.location.href);

  if (query.trim()) {
    url.searchParams.set('q', query);
  } else {
    url.searchParams.delete('q');
  }

  window.history.replaceState(window.history.state, '', url);
}

export function parseSearchResultUrl(
  url: string,
): SearchResultNavigation | null {
  const parsedUrl = new URL(url, window.location.origin);
  const hash = parsedUrl.hash ? parsedUrl.hash.slice(1) : undefined;
  const userMatch = parsedUrl.pathname.match(/^\/users\/([^/]+)$/);
  const topicPostsMatch = parsedUrl.pathname.match(
    /^\/topics\/([^/]+)\/posts$/,
  );
  const loungePostThreadMatch = parsedUrl.pathname.match(
    /^\/lounge\/posts\/([^/]+)$/,
  );

  if (userMatch) {
    return {
      to: '/users/$username',
      params: { username: decodeURIComponent(userMatch[1]) },
    };
  }

  if (topicPostsMatch) {
    return {
      to: '/topics/$topicId/posts',
      params: { topicId: topicPostsMatch[1] },
      hash,
    };
  }

  if (loungePostThreadMatch) {
    return {
      to: '/lounge/posts/$loungePostId',
      params: { loungePostId: loungePostThreadMatch[1] },
      hash,
    };
  }

  if (parsedUrl.pathname === '/lounge') {
    return {
      to: '/lounge',
      hash,
    };
  }

  return null;
}
