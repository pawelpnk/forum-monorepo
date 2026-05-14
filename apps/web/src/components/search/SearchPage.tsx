import { useEffect, useMemo, useState } from 'react';
import { useSearch } from '../../hooks/queries/search/useSearch';
import { Input } from '../../ui/primitives/input/Input';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { EmptyState } from '../../ui/feedback/EmptyState';
import {
  getInitialSearchQueryFromUrl,
  updateSearchQueryParam,
} from '../../utils/search/search';
import { SearchResultItem } from './SearchResultItem';

const pageClass = 'mx-auto w-full max-w-4xl';

const titleClass =
  'text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50';

const subtitleClass = 'mt-2 text-sm text-zinc-600 dark:text-zinc-400';

const formClass = 'mt-6 space-y-2';

const labelClass = 'block text-sm font-medium text-zinc-800 dark:text-zinc-200';

const helperClass = 'text-sm text-zinc-500 dark:text-zinc-400';

const resultsClass = 'mt-8 space-y-3';

export function SearchPage() {
  const [query, setQuery] = useState(getInitialSearchQueryFromUrl);
  const trimmedQuery = query.trim();
  const canSearch = trimmedQuery.length >= 2;
  const { data, isLoading, error } = useSearch(query);
  const results = useMemo(() => data?.results ?? [], [data?.results]);

  useEffect(() => {
    updateSearchQueryParam(query);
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
