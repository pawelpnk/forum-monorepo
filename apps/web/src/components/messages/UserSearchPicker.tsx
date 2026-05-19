import { useMemo, useState } from 'react';
import type { SearchResult } from '@forum/shared';
import { useSearch } from '../../hooks/queries/search/useSearch';
import { Button } from '../../ui/primitives/button/Button';
import { Input } from '../../ui/primitives/input/Input';
import { ErrorState } from '../../ui/feedback/ErrorState';

export type PickedUser = {
  id: number;
  username: string;
};

type Props = {
  excludeUserIds: number[];
  inputId: string;
  onPick: (user: PickedUser) => void;
  disabled?: boolean;
};

const wrapperClass = 'space-y-3';
const labelClass = 'block text-sm font-medium text-zinc-800 dark:text-zinc-200';
const helperClass = 'text-sm text-zinc-500 dark:text-zinc-400';
const resultsClass = 'space-y-2';
const resultClass =
  'flex items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-950';
const usernameClass = 'text-sm font-medium text-zinc-900 dark:text-zinc-100';

export function UserSearchPicker({
  excludeUserIds,
  inputId,
  onPick,
  disabled = false,
}: Props) {
  const [query, setQuery] = useState('');
  const search = useSearch(query);
  const userResults = useMemo(
    () =>
      (search.data?.results ?? [])
        .filter(isUserSearchResult)
        .filter((result) => !excludeUserIds.includes(result.record_id))
        .slice(0, 6),
    [excludeUserIds, search.data?.results],
  );

  return (
    <div className={wrapperClass}>
      <label className={labelClass} htmlFor={inputId}>
        Search users
      </label>
      <Input
        id={inputId}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        autoComplete="off"
        disabled={disabled}
      />

      {query.trim().length > 0 && query.trim().length < 2 && (
        <p className={helperClass}>Type at least 2 characters.</p>
      )}

      {search.error && <ErrorState error={search.error} />}

      {query.trim().length >= 2 && search.isLoading && (
        <p className={helperClass}>Searching...</p>
      )}

      {query.trim().length >= 2 &&
        !search.isLoading &&
        userResults.length > 0 && (
          <ul className={resultsClass}>
            {userResults.map((result) => (
              <li key={result.record_id} className={resultClass}>
                <span className={usernameClass}>{result.title}</span>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    onPick({
                      id: result.record_id,
                      username: result.title,
                    })
                  }
                  disabled={disabled}
                >
                  Add
                </Button>
              </li>
            ))}
          </ul>
        )}
    </div>
  );
}

function isUserSearchResult(result: SearchResult) {
  return result.type === 'user';
}
