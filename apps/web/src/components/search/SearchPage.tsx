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
import {
  pageClass,
  titleClass,
  subtitleClass,
  formClass,
  labelClass,
  helperClass,
  resultsClass,
} from '../../styles/search/SearchPage';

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
