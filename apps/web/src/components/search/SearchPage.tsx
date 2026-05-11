import { useEffect, useMemo, useState } from 'react';
import type { SearchResult } from '@forum/shared';
import { useSearch } from '../../hooks/queries/search/useSearch';
import { Card } from '../../ui/primitives/card/Card';
import { Input } from '../../ui/primitives/input/Input';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { EmptyState } from '../../ui/feedback/EmptyState';

const pageClass = 'mx-auto w-full max-w-4xl';

const titleClass =
  'text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50';

const subtitleClass = 'mt-2 text-sm text-zinc-600 dark:text-zinc-400';

const formClass = 'mt-6 space-y-2';

const labelClass = 'block text-sm font-medium text-zinc-800 dark:text-zinc-200';

const helperClass = 'text-sm text-zinc-500 dark:text-zinc-400';

const resultsClass = 'mt-8 space-y-3';

const resultCardClass =
  'p-5 transition hover:border-zinc-300 hover:bg-zinc-50 dark:hover:border-zinc-700 dark:hover:bg-zinc-900';

const typeLabelClass =
  'inline-flex rounded-full border border-zinc-300 bg-zinc-50 px-2 py-0.5 text-xs font-medium text-zinc-600 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300';

const resultLinkClass =
  'mt-3 block text-base font-semibold text-zinc-950 transition hover:text-black dark:text-zinc-50 dark:hover:text-white';

const excerptClass = 'mt-2 text-sm leading-6 text-zinc-700 dark:text-zinc-300';

const metaClass = 'mt-3 text-xs text-zinc-500 dark:text-zinc-500';

const typeLabels: Record<string, string> = {
  user: 'User',
  topic: 'Topic',
  forum_post: 'Forum post',
  lounge_post: 'Lounge post',
  lounge_reply: 'Lounge reply',
};

function initialQueryFromUrl() {
  return new URLSearchParams(window.location.search).get('q') ?? '';
}

function readableType(type: string) {
  return typeLabels[type] ?? type;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

function updateSearchParam(query: string) {
  const url = new URL(window.location.href);

  if (query.trim()) {
    url.searchParams.set('q', query);
  } else {
    url.searchParams.delete('q');
  }

  window.history.replaceState(window.history.state, '', url);
}

function SearchResultItem({ result }: { result: SearchResult }) {
  return (
    <li>
      <Card className={resultCardClass}>
        <span className={typeLabelClass}>{readableType(result.type)}</span>

        <a href={result.url} className={resultLinkClass}>
          {result.title}
        </a>

        {result.excerpt && <p className={excerptClass}>{result.excerpt}</p>}

        <div className={metaClass}>{formatDate(result.created_at)}</div>
      </Card>
    </li>
  );
}

export function SearchPage() {
  const [query, setQuery] = useState(initialQueryFromUrl);
  const trimmedQuery = query.trim();
  const canSearch = trimmedQuery.length >= 2;
  const { data, isLoading, error } = useSearch(query);
  const results = useMemo(() => data?.results ?? [], [data?.results]);

  useEffect(() => {
    updateSearchParam(query);
  }, [query]);

  return (
    <div className={pageClass}>
      <div>
        <h1 className={titleClass}>Search</h1>
        <p className={subtitleClass}>
          Search users, topics, posts, and lounge discussions.
        </p>
      </div>

      <div className={formClass}>
        <label className={labelClass} htmlFor="search-query">
          Search query
        </label>
        <Input
          id="search-query"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          autoComplete="off"
        />
        {!canSearch && (
          <p className={helperClass}>Type at least 2 characters to search.</p>
        )}
      </div>

      {canSearch && isLoading && (
        <p className={subtitleClass}>Loading search results...</p>
      )}

      {canSearch && error && <ErrorState error={error} />}

      {canSearch && !isLoading && !error && results.length === 0 && (
        <div className={resultsClass}>
          <EmptyState
            title="No results found."
            description="Try a different search query."
          />
        </div>
      )}

      {canSearch && !isLoading && !error && results.length > 0 && (
        <ul className={resultsClass}>
          {results.map((result) => (
            <SearchResultItem
              key={`${result.type}-${result.record_id}-${result.url}`}
              result={result}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
