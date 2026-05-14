const typeLabels: Record<string, string> = {
  user: 'User',
  topic: 'Topic',
  forum_post: 'Forum post',
  lounge_post: 'Lounge post',
  lounge_reply: 'Lounge reply',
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
