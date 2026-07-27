import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ApiError, SearchResult } from '@forum/shared';
import { describe, expect, it, vi } from 'vitest';
import { UserSearchPicker } from './UserSearchPicker';
import type { UserSearchPickerState } from '../../hooks/ui/messages/useUserSearchPicker';

describe('UserSearchPicker', () => {
  it('renders the search input', () => {
    renderPicker({ picker: pickerState({ query: 'bo' }) });

    expect(screen.getByLabelText('Search users')).toHaveValue('bo');
  });

  it('calls the picker query change handler', () => {
    const onQueryChange = vi.fn();

    renderPicker({ picker: pickerState({ onQueryChange }) });

    fireEvent.change(screen.getByLabelText('Search users'), {
      target: { value: 'bo' },
    });

    expect(onQueryChange).toHaveBeenCalledWith('bo');
  });

  it('renders the minimum query hint', () => {
    renderPicker({ picker: pickerState({ showMinimumQueryHint: true }) });

    expect(screen.getByText('Type at least 2 characters.')).toBeInTheDocument();
  });

  it('renders loading state', () => {
    renderPicker({ picker: pickerState({ showLoading: true }) });

    expect(screen.getByText('Searching...')).toBeInTheDocument();
  });

  it('renders error state', () => {
    renderPicker({ picker: pickerState({ error: apiError() }) });

    expect(screen.getByText('Search unavailable')).toBeInTheDocument();
    expect(screen.getByText('Search failed')).toBeInTheDocument();
  });

  it('renders results', () => {
    renderPicker({
      picker: pickerState({
        results: [searchResult({ record_id: 2, title: 'bob' })],
        showResults: true,
      }),
    });

    expect(screen.getByText('bob')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add' })).toBeInTheDocument();
  });

  it('clicking a result calls hook behavior through UI', async () => {
    const user = userEvent.setup();
    const result = searchResult({ record_id: 2, title: 'bob' });
    const pickResult = vi.fn();

    renderPicker({
      picker: pickerState({
        results: [result],
        pickResult,
        showResults: true,
      }),
    });

    await user.click(screen.getByRole('button', { name: 'Add' }));

    expect(pickResult).toHaveBeenCalledWith(result);
  });

  it('disables Add when the picker cannot select a result', () => {
    renderPicker({
      picker: pickerState({
        canSelectResult: vi.fn(() => false),
        results: [searchResult({ record_id: 2, title: 'bob' })],
        showResults: true,
      }),
    });

    expect(screen.getByRole('button', { name: 'Add' })).toBeDisabled();
  });

  it('renders selected users', () => {
    renderPicker({
      picker: pickerState({
        selectedUsers: [{ id: 2, username: 'bob' }],
        selectedUserIds: [2],
      }),
    });

    expect(screen.getByText('bob')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Remove' })).toBeInTheDocument();
  });

  it('removes selected users through UI', async () => {
    const user = userEvent.setup();
    const removeUser = vi.fn();

    renderPicker({
      picker: pickerState({
        removeUser,
        selectedUsers: [{ id: 2, username: 'bob' }],
        selectedUserIds: [2],
      }),
    });

    await user.click(screen.getByRole('button', { name: 'Remove' }));

    expect(removeUser).toHaveBeenCalledWith(2);
  });

  it('disables input, Add, and Remove controls when disabled', () => {
    renderPicker({
      disabled: true,
      picker: pickerState({
        query: 'bo',
        results: [searchResult({ record_id: 2, title: 'bob' })],
        selectedUsers: [{ id: 3, username: 'cora' }],
        selectedUserIds: [3],
        showResults: true,
      }),
    });

    expect(screen.getByLabelText('Search users')).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Add' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Remove' })).toBeDisabled();
  });
});

function renderPicker({
  picker = pickerState(),
  disabled = false,
}: {
  picker?: UserSearchPickerState;
  disabled?: boolean;
} = {}) {
  return render(
    <UserSearchPicker
      inputId="user-search"
      picker={picker}
      disabled={disabled}
    />,
  );
}

function pickerState(
  overrides: Partial<UserSearchPickerState> = {},
): UserSearchPickerState {
  return {
    query: '',
    onQueryChange: vi.fn(),
    results: [],
    selectedUsers: [],
    selectedUserIds: [],
    addUser: vi.fn(),
    removeUser: vi.fn(),
    clearSelectedUsers: vi.fn(),
    reset: vi.fn(),
    pickResult: vi.fn(),
    canSelectUser: vi.fn(() => true),
    canSelectResult: vi.fn(() => true),
    isLoading: false,
    error: null,
    showMinimumQueryHint: false,
    showLoading: false,
    showResults: false,
    ...overrides,
  };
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

function apiError(): ApiError {
  return {
    error: {
      code: 'search_unavailable',
      message: 'Search failed',
      details: {},
    },
  };
}
