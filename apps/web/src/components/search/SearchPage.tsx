import { useEffect, useState, type ChangeEvent } from 'react';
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

const SEARCH_QUERY_INPUT_ID = 'search-query';
const MIN_SEARCH_QUERY_LENGTH = 2;
const SEARCH_QUERY_LABEL = 'Search query';
const SEARCH_TITLE = 'Search';
const SEARCH_SUBTITLE = 'Search users, topics, posts, and lounge discussions.';
const MIN_QUERY_HINT = 'Type at least 2 characters to search.';
const LOADING_RESULTS_LABEL = 'Loading search results...';
const EMPTY_RESULTS_TITLE = 'No results found.';
const EMPTY_RESULTS_DESCRIPTION = 'Try a different search query.';

export function SearchPage() {
  const [query, setQuery] = useState(getInitialSearchQueryFromUrl);
  const trimmedQuery = query.trim();
  const canSearch = trimmedQuery.length >= MIN_SEARCH_QUERY_LENGTH;
  const { data, isLoading, error } = useSearch(query);
  const results = data?.results ?? [];
  const resultsCount = results.length;
  const hasResults = resultsCount > 0;
  const showMinQueryHint = !canSearch;
  const showLoadingResults = canSearch && isLoading;
  const showSearchError = canSearch && Boolean(error);
  const showEmptyResults = canSearch && !isLoading && !error && !hasResults;
  const showResultsList = canSearch && !isLoading && !error && hasResults;

  useEffect(() => {
    updateSearchQueryParam(query);
  }, [query]);

  function changeQuery(event: ChangeEvent<HTMLInputElement>) {
    setQuery(event.target.value);
  }

  return (
    <div className={pageClass}>
      <div>
        <h1 className={titleClass}>{SEARCH_TITLE}</h1>
        <p className={subtitleClass}>{SEARCH_SUBTITLE}</p>
      </div>

      <div className={formClass}>
        <label className={labelClass} htmlFor={SEARCH_QUERY_INPUT_ID}>
          {SEARCH_QUERY_LABEL}
        </label>
        <Input
          id={SEARCH_QUERY_INPUT_ID}
          value={query}
          onChange={changeQuery}
          autoComplete="off"
        />
        {showMinQueryHint && <p className={helperClass}>{MIN_QUERY_HINT}</p>}
      </div>

      {showLoadingResults && (
        <p className={subtitleClass}>{LOADING_RESULTS_LABEL}</p>
      )}

      {showSearchError && <ErrorState error={error} />}

      {showEmptyResults && (
        <div className={resultsClass}>
          <EmptyState
            title={EMPTY_RESULTS_TITLE}
            description={EMPTY_RESULTS_DESCRIPTION}
          />
        </div>
      )}

      {showResultsList && (
        <ul className={resultsClass}>
          {results.map((result) => {
            const resultKey = `${result.type}-${result.record_id}-${result.url}`;

            return <SearchResultItem key={resultKey} result={result} />;
          })}
        </ul>
      )}
    </div>
  );
}
