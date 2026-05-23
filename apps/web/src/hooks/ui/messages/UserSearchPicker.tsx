import type { UserSearchPickerState } from './useUserSearchPicker';
import { Button } from '../../../ui/primitives/button/Button';
import { Input } from '../../../ui/primitives/input/Input';
import { ErrorState } from '../../../ui/feedback/ErrorState';

type Props = {
  inputId: string;
  picker: UserSearchPickerState;
  disabled?: boolean;
};

const wrapperClass = 'space-y-3';
const labelClass = 'block text-sm font-medium text-zinc-800 dark:text-zinc-200';
const helperClass = 'text-sm text-zinc-500 dark:text-zinc-400';
const resultsClass = 'space-y-2';
const resultClass =
  'flex items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-950';
const usernameClass = 'text-sm font-medium text-zinc-900 dark:text-zinc-100';
const selectedClass = 'flex flex-wrap gap-2';
const chipClass =
  'inline-flex items-center gap-2 rounded-full border border-zinc-300 px-3 py-1 text-xs text-zinc-700 dark:border-zinc-700 dark:text-zinc-200';

export function UserSearchPicker({ inputId, picker, disabled = false }: Props) {
  return (
    <div className={wrapperClass}>
      <label className={labelClass} htmlFor={inputId}>
        Search users
      </label>
      <Input
        id={inputId}
        value={picker.query}
        onChange={(event) => picker.onQueryChange(event.target.value)}
        autoComplete="off"
        disabled={disabled}
      />

      {picker.showMinimumQueryHint && (
        <p className={helperClass}>Type at least 2 characters.</p>
      )}

      {picker.error && <ErrorState error={picker.error} />}

      {picker.showLoading && <p className={helperClass}>Searching...</p>}

      {picker.showResults && (
        <ul className={resultsClass}>
          {picker.results.map((result) => (
            <li key={result.record_id} className={resultClass}>
              <span className={usernameClass}>{result.title}</span>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => picker.pickResult(result)}
                disabled={disabled || !picker.canSelectResult(result)}
              >
                Add
              </Button>
            </li>
          ))}
        </ul>
      )}

      {picker.selectedUsers.length > 0 && (
        <div className={selectedClass}>
          {picker.selectedUsers.map((user) => (
            <span key={user.id} className={chipClass}>
              {user.username}
              <button
                type="button"
                onClick={() => picker.removeUser(user.id)}
                disabled={disabled}
              >
                Remove
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
