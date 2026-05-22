import { useMemo, useState } from 'react';
import type { SearchResult } from '@forum/shared';
import { useSearch } from '../../queries/search/useSearch';

type Options = {
  excludeUserIds: number[];
  maxSelected?: number;
  onPick?: (user: PickedUser) => void;
  selectionMode?: UserSearchPickerSelectionMode;
};

export type PickedUser = {
  id: number;
  username: string;
};

export type UserSearchPickerSelectionMode = 'multiple' | 'none';

export type UserSearchPickerState = {
  query: string;
  onQueryChange: (query: string) => void;
  results: SearchResult[];
  selectedUsers: PickedUser[];
  selectedUserIds: number[];
  addUser: (user: PickedUser) => void;
  removeUser: (userId: number) => void;
  clearSelectedUsers: () => void;
  reset: () => void;
  pickResult: (result: SearchResult) => void;
  canSelectUser: (user: PickedUser) => boolean;
  canSelectResult: (result: SearchResult) => boolean;
  isLoading: boolean;
  error: ReturnType<typeof useSearch>['error'];
  showMinimumQueryHint: boolean;
  showLoading: boolean;
  showResults: boolean;
};

export function useUserSearchPicker({
  excludeUserIds,
  maxSelected,
  onPick,
  selectionMode = 'multiple',
}: Options): UserSearchPickerState {
  const [query, setQuery] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<PickedUser[]>([]);
  const trimmedQuery = query.trim();
  const search = useSearch(query);
  const selectedUserIds = useMemo(
    () => selectedUsers.map((user) => user.id),
    [selectedUsers],
  );
  const excludedUserIds = useMemo(
    () => [...excludeUserIds, ...selectedUserIds],
    [excludeUserIds, selectedUserIds],
  );
  const results = useMemo(
    () =>
      (search.data?.results ?? [])
        .filter(isUserSearchResult)
        .filter((result) => !excludedUserIds.includes(result.record_id))
        .slice(0, 6),
    [excludedUserIds, search.data?.results],
  );

  function onQueryChange(nextQuery: string) {
    setQuery(nextQuery);
  }

  function addUser(user: PickedUser) {
    if (excludeUserIds.includes(user.id)) return;

    if (selectionMode === 'none') {
      onPick?.(user);
      return;
    }

    let added = false;

    setSelectedUsers((current) => {
      if (current.some((selected) => selected.id === user.id)) return current;
      if (maxSelected !== undefined && current.length >= maxSelected) {
        return current;
      }

      added = true;
      return [...current, user];
    });

    if (added) onPick?.(user);
  }

  function removeUser(userId: number) {
    setSelectedUsers((current) =>
      current.filter((selected) => selected.id !== userId),
    );
  }

  function clearSelectedUsers() {
    setSelectedUsers([]);
  }

  function reset() {
    setQuery('');
    clearSelectedUsers();
  }

  function pickUser(result: SearchResult) {
    addUser(userFromResult(result));
  }

  function canSelectUser(user: PickedUser) {
    if (excludeUserIds.includes(user.id)) return false;
    if (selectionMode === 'none') return true;
    if (selectedUserIds.includes(user.id)) return false;
    if (maxSelected !== undefined && selectedUsers.length >= maxSelected) {
      return false;
    }

    return true;
  }

  function canSelectResult(result: SearchResult) {
    return canSelectUser(userFromResult(result));
  }

  return {
    query,
    onQueryChange,
    results,
    selectedUsers,
    selectedUserIds,
    addUser,
    removeUser,
    clearSelectedUsers,
    reset,
    pickResult: pickUser,
    canSelectUser,
    canSelectResult,
    isLoading: search.isLoading,
    error: search.error,
    showMinimumQueryHint: trimmedQuery.length > 0 && trimmedQuery.length < 2,
    showLoading: trimmedQuery.length >= 2 && search.isLoading,
    showResults:
      trimmedQuery.length >= 2 && !search.isLoading && results.length > 0,
  };
}

function isUserSearchResult(result: SearchResult) {
  return result.type === 'user';
}

function userFromResult(result: SearchResult) {
  return {
    id: result.record_id,
    username: result.title,
  };
}
