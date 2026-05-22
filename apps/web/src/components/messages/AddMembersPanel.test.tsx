import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ApiError, Conversation } from '@forum/shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AddMembersPanel } from './AddMembersPanel';
import { conversation } from '../../hooks/queries/messages/messageHookTestFixtures';
import { useAddConversationMembers } from '../../hooks/queries/messages/useAddConversationMembers';
import {
  useUserSearchPicker,
  type UserSearchPickerState,
} from '../../hooks/ui/messages/useUserSearchPicker';

type UserSearchPickerProps = {
  inputId: string;
  picker: UserSearchPickerState;
  disabled?: boolean;
};

const mutateAsyncMock = vi.hoisted(() => vi.fn());
const userSearchPickerComponentMock = vi.hoisted(() =>
  vi.fn((props: UserSearchPickerProps) => (
    <div
      data-testid="user-search-picker"
      data-disabled={String(Boolean(props.disabled))}
      data-input-id={props.inputId}
    />
  )),
);

vi.mock('../../hooks/queries/messages/useAddConversationMembers', () => ({
  useAddConversationMembers: vi.fn(),
}));

vi.mock('../../hooks/ui/messages/useUserSearchPicker', () => ({
  useUserSearchPicker: vi.fn(),
}));

vi.mock('../../hooks/ui/messages/UserSearchPicker', () => ({
  UserSearchPicker: userSearchPickerComponentMock,
}));

describe('AddMembersPanel', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mutateAsyncMock.mockResolvedValue({ conversation: roomConversation() });
    vi.mocked(useAddConversationMembers).mockReturnValue(mutationResult());
    vi.mocked(useUserSearchPicker).mockReturnValue(pickerState());
  });

  it('renders title and UserSearchPicker with inputId based on conversation id', () => {
    renderPanel();

    expect(
      screen.getByRole('heading', { name: 'Add people' }),
    ).toBeInTheDocument();
    expect(screen.getByTestId('user-search-picker')).toHaveAttribute(
      'data-input-id',
      'add-members-3',
    );
  });

  it('passes participant ids and remaining slots to useUserSearchPicker', () => {
    renderPanel();

    expect(useUserSearchPicker).toHaveBeenCalledWith({
      excludeUserIds: [1, 2],
      maxSelected: 8,
    });
  });

  it('renders ErrorState when mutation has error', () => {
    vi.mocked(useAddConversationMembers).mockReturnValue(
      mutationResult({ error: apiError() }),
    );

    renderPanel();

    expect(screen.getByText('Unable to add members')).toBeInTheDocument();
  });

  it('calls onCancel from the Cancel button', async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();

    renderPanel({ onCancel });

    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(onCancel).toHaveBeenCalledOnce();
  });

  it('disables Add people when no users are selected', () => {
    renderPanel();

    expect(screen.getByRole('button', { name: 'Add people' })).toBeDisabled();
  });

  it('submits selected users, resets picker, and calls onAdded after successful add', async () => {
    const user = userEvent.setup();
    const reset = vi.fn();
    const onAdded = vi.fn();
    vi.mocked(useUserSearchPicker).mockReturnValue(
      pickerState({
        reset,
        selectedUserIds: [4, 5],
        selectedUsers: [
          { id: 4, username: 'dana' },
          { id: 5, username: 'erin' },
        ],
      }),
    );

    renderPanel({ onAdded });

    await user.click(screen.getByRole('button', { name: 'Add people' }));

    expect(mutateAsyncMock).toHaveBeenCalledWith({
      conversationId: 3,
      userIds: [4, 5],
    });
    await waitFor(() => {
      expect(reset).toHaveBeenCalledOnce();
      expect(onAdded).toHaveBeenCalledOnce();
    });
  });

  it('disables buttons and shows pending text while adding', () => {
    vi.mocked(useAddConversationMembers).mockReturnValue(
      mutationResult({ isPending: true }),
    );
    vi.mocked(useUserSearchPicker).mockReturnValue(
      pickerState({
        selectedUserIds: [4],
        selectedUsers: [{ id: 4, username: 'dana' }],
      }),
    );

    renderPanel();

    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Adding...' })).toBeDisabled();
  });

  it('disables picker when no room slots remain', () => {
    renderPanel({ conversation: roomConversation({ participantCount: 10 }) });

    expect(screen.getByTestId('user-search-picker')).toHaveAttribute(
      'data-disabled',
      'true',
    );
    expect(useUserSearchPicker).toHaveBeenCalledWith({
      excludeUserIds: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
      maxSelected: 0,
    });
  });

  it('disables picker when selected users fill remaining slots', () => {
    vi.mocked(useUserSearchPicker).mockReturnValue(
      pickerState({
        selectedUserIds: [4, 5, 6, 7, 8, 9, 10, 11],
        selectedUsers: [
          { id: 4, username: 'user4' },
          { id: 5, username: 'user5' },
          { id: 6, username: 'user6' },
          { id: 7, username: 'user7' },
          { id: 8, username: 'user8' },
          { id: 9, username: 'user9' },
          { id: 10, username: 'user10' },
          { id: 11, username: 'user11' },
        ],
      }),
    );

    renderPanel();

    expect(screen.getByTestId('user-search-picker')).toHaveAttribute(
      'data-disabled',
      'true',
    );
  });
});

function renderPanel({
  conversation: currentConversation = roomConversation(),
  onAdded = vi.fn(),
  onCancel = vi.fn(),
}: {
  conversation?: Conversation;
  onAdded?: () => void;
  onCancel?: () => void;
} = {}) {
  return render(
    <AddMembersPanel
      conversation={currentConversation}
      onAdded={onAdded}
      onCancel={onCancel}
    />,
  );
}

function mutationResult(
  overrides: Partial<ReturnType<typeof useAddConversationMembers>> = {},
) {
  return {
    mutateAsync: mutateAsyncMock,
    error: null,
    isPending: false,
    ...overrides,
  } as ReturnType<typeof useAddConversationMembers>;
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

function roomConversation({
  participantCount = 2,
}: { participantCount?: number } = {}): Conversation {
  return {
    ...conversation,
    kind: 'room',
    title: 'Room',
    participants: Array.from({ length: participantCount }, (_, index) => ({
      id: index + 1,
      username: `user${index + 1}`,
      role: 'member',
    })),
    can_add_members: true,
  };
}

function apiError(): ApiError {
  return {
    error: {
      code: 'validation_error',
      message: 'Unable to add members',
      details: {},
    },
  };
}
