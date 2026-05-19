import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CreateConversationPanel } from './CreateConversationPanel';
import { useSearch } from '../../hooks/queries/search/useSearch';
import { useCreateDirectConversation } from '../../hooks/queries/messages/useCreateDirectConversation';
import { useCreateRoomConversation } from '../../hooks/queries/messages/useCreateRoomConversation';
import { conversation } from '../../hooks/queries/messages/messageHookTestFixtures';

const navigateMock = vi.fn();
const createDirectMutateAsyncMock = vi.fn();
const createRoomMutateAsyncMock = vi.fn();

vi.mock('@tanstack/react-router', () => ({
  useNavigate: () => navigateMock,
}));

vi.mock('../../hooks/queries/search/useSearch', () => ({
  useSearch: vi.fn(),
}));

vi.mock('../../hooks/queries/messages/useCreateDirectConversation', () => ({
  useCreateDirectConversation: vi.fn(),
}));

vi.mock('../../hooks/queries/messages/useCreateRoomConversation', () => ({
  useCreateRoomConversation: vi.fn(),
}));

function mutationResult(mutateAsync: ReturnType<typeof vi.fn>) {
  return {
    mutateAsync,
    error: null,
    isPending: false,
  } as ReturnType<typeof useCreateDirectConversation>;
}

describe('CreateConversationPanel', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useSearch).mockReturnValue({
      data: {
        query: 'bo',
        results: [
          {
            type: 'user',
            record_id: 2,
            title: 'bob',
            excerpt: null,
            url: '/users/bob',
            created_at: '2026-05-17T10:00:00Z',
          },
        ],
      },
      error: null,
      isLoading: false,
    } as ReturnType<typeof useSearch>);
    vi.mocked(useCreateDirectConversation).mockReturnValue(
      mutationResult(createDirectMutateAsyncMock),
    );
    vi.mocked(useCreateRoomConversation).mockReturnValue(
      mutationResult(createRoomMutateAsyncMock) as ReturnType<
        typeof useCreateRoomConversation
      >,
    );
  });

  it('starts a direct conversation from user search', async () => {
    const user = userEvent.setup();
    createDirectMutateAsyncMock.mockResolvedValue({ conversation });

    render(<CreateConversationPanel currentUserId={1} />);

    await user.type(screen.getByLabelText('Search users'), 'bo');
    await user.click(screen.getByRole('button', { name: 'Add' }));

    expect(createDirectMutateAsyncMock).toHaveBeenCalledWith({ userId: 2 });
    expect(navigateMock).toHaveBeenCalledWith({
      to: '/messages/$conversationId',
      params: { conversationId: '3' },
    });
  });

  it('selects room users and creates a room', async () => {
    const user = userEvent.setup();
    createRoomMutateAsyncMock.mockResolvedValue({ conversation });

    render(<CreateConversationPanel currentUserId={1} />);

    await user.click(screen.getByRole('button', { name: 'Room' }));
    await user.type(screen.getByLabelText('Room name'), 'Planning');
    await user.type(screen.getByLabelText('Search users'), 'bo');
    await user.click(screen.getByRole('button', { name: 'Add' }));

    expect(screen.getByText('bob')).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Add' }),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Create room' }));

    expect(createRoomMutateAsyncMock).toHaveBeenCalledWith({
      title: 'Planning',
      userIds: [2],
    });
  });

  it('does not show current user as selectable', async () => {
    const user = userEvent.setup();
    vi.mocked(useSearch).mockReturnValue({
      data: {
        query: 'al',
        results: [
          {
            type: 'user',
            record_id: 1,
            title: 'alice',
            excerpt: null,
            url: '/users/alice',
            created_at: '2026-05-17T10:00:00Z',
          },
        ],
      },
      error: null,
      isLoading: false,
    } as ReturnType<typeof useSearch>);

    render(<CreateConversationPanel currentUserId={1} />);

    await user.type(screen.getByLabelText('Search users'), 'al');

    expect(screen.queryByText('alice')).not.toBeInTheDocument();
  });
});
