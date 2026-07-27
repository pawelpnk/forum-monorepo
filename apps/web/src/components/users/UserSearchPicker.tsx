import type { ChangeEvent } from 'react';
import type { UserSearchPickerState } from '../../hooks/ui/messages/useUserSearchPicker';
import { Button } from '../../ui/primitives/button/Button';
import { Input } from '../../ui/primitives/input/Input';
import { ErrorState } from '../../ui/feedback/ErrorState';
import {
  wrapperClass,
  labelClass,
  helperClass,
  resultsClass,
  resultClass,
  usernameClass,
  selectedClass,
  chipClass,
} from '../../styles/users/UserSearchPicker';

type Props = {
  inputId: string;
  picker: UserSearchPickerState;
  disabled?: boolean;
};

const SEARCH_USERS_LABEL = 'Search users';
const MINIMUM_QUERY_HINT = 'Type at least 2 characters.';
const SEARCHING_USERS_LABEL = 'Searching...';
const ADD_USER_LABEL = 'Add';
const REMOVE_USER_LABEL = 'Remove';

export function UserSearchPicker({ inputId, picker, disabled = false }: Props) {
  function changeQuery(event: ChangeEvent<HTMLInputElement>) {
    picker.onQueryChange(event.target.value);
  }

  return (
    <div className={wrapperClass}>
      <label className={labelClass} htmlFor={inputId}>
        {SEARCH_USERS_LABEL}
      </label>
      <Input
        id={inputId}
        value={picker.query}
        onChange={changeQuery}
        autoComplete="off"
        disabled={disabled}
      />

      {picker.showMinimumQueryHint && (
        <p className={helperClass}>{MINIMUM_QUERY_HINT}</p>
      )}

      {picker.error && <ErrorState error={picker.error} />}

      {picker.showLoading && (
        <p className={helperClass}>{SEARCHING_USERS_LABEL}</p>
      )}

      {picker.showResults && (
        <ul className={resultsClass}>
          {picker.results.map((result) => {
            const selectDisabled = disabled || !picker.canSelectResult(result);

            function pickUser() {
              picker.pickResult(result);
            }

            return (
              <li key={result.record_id} className={resultClass}>
                <span className={usernameClass}>{result.title}</span>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={pickUser}
                  disabled={selectDisabled}
                >
                  {ADD_USER_LABEL}
                </Button>
              </li>
            );
          })}
        </ul>
      )}

      {picker.selectedUsers.length > 0 && (
        <div className={selectedClass}>
          {picker.selectedUsers.map((user) => {
            function removeUser() {
              picker.removeUser(user.id);
            }

            return (
              <span key={user.id} className={chipClass}>
                {user.username}
                <button type="button" onClick={removeUser} disabled={disabled}>
                  {REMOVE_USER_LABEL}
                </button>
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}
