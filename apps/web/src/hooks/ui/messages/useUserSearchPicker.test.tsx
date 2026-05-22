import { act, renderHook } from '@testing-library/react';
import type { ApiError, SearchResult } from '@forum/shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useSearch } from '../../queries/search/useSearch';
import { useUserSearchPicker } from './useUserSearchPicker';

const useSearchMock = vi.hoisted(() => vi.fn());

vi.mock('../../queries/search/useSearch', () => ({
  useSearch: useSearchMock,
}));

describe('useUserSearchPicker', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSearchState();
  });

  it('updates search query state', () => {
    const { result } = renderUserSearchPickerHook();

    act(() => result.current.onQueryChange('bo'));

    expect(result.current.query).toBe('bo');
    expect(useSearchMock).toHaveBeenLastCalledWith('bo');
  });

  it('returns selectable user results', () => {
    mockSearchState({
      data: {
        query: 'bo',
        results: [
          searchResult({ record_id: 1, title: 'alice' }),
          searchResult({ record_id: 2, title: 'bob' }),
          searchResult({ record_id: 3, title: 'post', type: 'post' }),
          searchResult({ record_id: 4, title: 'cara' }),
          searchResult({ record_id: 5, title: 'dana' }),
          searchResult({ record_id: 6, title: 'erin' }),
          searchResult({ record_id: 7, title: 'frank' }),
          searchResult({ record_id: 8, title: 'gina' }),
          searchResult({ record_id: 9, title: 'hank' }),
        ],
      },
    });

    const { result } = renderUserSearchPickerHook({ excludeUserIds: [1] });

    expect(result.current.results.map((user) => user.title)).toEqual([
      'bob',
      'cara',
      'dana',
      'erin',
      'frank',
      'gina',
    ]);
  });

  it('adds selected users', () => {
    const { result } = renderUserSearchPickerHook();

    act(() => result.current.addUser({ id: 2, username: 'bob' }));

    expect(result.current.selectedUsers).toEqual([{ id: 2, username: 'bob' }]);
    expect(result.current.selectedUserIds).toEqual([2]);
  });

  it('removes selected users', () => {
    const { result } = renderUserSearchPickerHook();

    act(() => {
      result.current.addUser({ id: 2, username: 'bob' });
      result.current.addUser({ id: 3, username: 'cara' });
    });
    act(() => result.current.removeUser(2));

    expect(result.current.selectedUsers).toEqual([{ id: 3, username: 'cara' }]);
  });

  it('prevents duplicate selected users', () => {
    const { result } = renderUserSearchPickerHook();

    act(() => {
      result.current.addUser({ id: 2, username: 'bob' });
      result.current.addUser({ id: 2, username: 'bob' });
    });

    expect(result.current.selectedUsers).toEqual([{ id: 2, username: 'bob' }]);
  });

  it('excludes current user from results and selection', () => {
    mockSearchState({
      data: {
        query: 'al',
        results: [
          searchResult({ record_id: 1, title: 'alice' }),
          searchResult({ record_id: 2, title: 'bob' }),
        ],
      },
    });
    const { result } = renderUserSearchPickerHook({ excludeUserIds: [1] });

    act(() => result.current.addUser({ id: 1, username: 'alice' }));

    expect(result.current.results.map((user) => user.title)).toEqual(['bob']);
    expect(result.current.selectedUsers).toEqual([]);
    expect(result.current.canSelectUser({ id: 1, username: 'alice' })).toBe(
      false,
    );
  });

  it('enforces max selection behavior', () => {
    const { result } = renderUserSearchPickerHook({ maxSelected: 1 });

    act(() => {
      result.current.addUser({ id: 2, username: 'bob' });
      result.current.addUser({ id: 3, username: 'cara' });
    });

    expect(result.current.selectedUsers).toEqual([{ id: 2, username: 'bob' }]);
    expect(result.current.canSelectUser({ id: 3, username: 'cara' })).toBe(
      false,
    );
  });

  it('passes through loading and error state', () => {
    const error: ApiError = {
      error: {
        code: 'search_failed',
        message: 'Search failed',
        details: {},
      },
    };
    mockSearchState({ error, isLoading: true });
    const { result } = renderUserSearchPickerHook();

    act(() => result.current.onQueryChange('bo'));

    expect(result.current.error).toBe(error);
    expect(result.current.isLoading).toBe(true);
    expect(result.current.showLoading).toBe(true);
  });

  it('calls onPick without storing selection in none selection mode', () => {
    const onPick = vi.fn();
    const { result } = renderUserSearchPickerHook({
      onPick,
      selectionMode: 'none',
    });

    act(() => result.current.pickResult(searchResult({ record_id: 2 })));

    expect(onPick).toHaveBeenCalledWith({ id: 2, username: 'bob' });
    expect(result.current.selectedUsers).toEqual([]);
  });
});

type HookOptions = {
  excludeUserIds?: number[];
  maxSelected?: number;
  onPick?: (user: { id: number; username: string }) => void;
  selectionMode?: 'multiple' | 'none';
};

function renderUserSearchPickerHook({
  excludeUserIds = [],
  maxSelected,
  onPick,
  selectionMode,
}: HookOptions = {}) {
  return renderHook(() =>
    useUserSearchPicker({
      excludeUserIds,
      maxSelected,
      onPick,
      selectionMode,
    }),
  );
}

function mockSearchState(state: Partial<ReturnType<typeof useSearch>> = {}) {
  useSearchMock.mockReturnValue({
    data: { query: '', results: [] },
    error: null,
    isLoading: false,
    ...state,
  } as ReturnType<typeof useSearch>);
}

function searchResult(overrides: Partial<SearchResult> = {}): SearchResult {
  return {
    type: 'user',
    record_id: 2,
    title: 'bob',
    excerpt: null,
    url: '/users/bob',
    created_at: '2026-05-17T10:00:00Z',
    ...overrides,
  };
}
