import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ConversationView } from './ConversationView';
import {
  conversation,
  message,
} from '../../hooks/queries/messages/messageHookTestFixtures';
import { useConversation } from '../../hooks/queries/messages/useConversation';
import { useMessages } from '../../hooks/queries/messages/useMessages';
import { useCreateMessage } from '../../hooks/queries/messages/useCreateMessage';
import { useMarkConversationRead } from '../../hooks/queries/messages/useMarkConversationRead';
import { useToggleMessageReaction } from '../../hooks/queries/messages/useToggleMessageReaction';

vi.mock('../../hooks/queries/messages/useConversation', () => ({
  useConversation: vi.fn(),
}));

vi.mock('../../hooks/queries/messages/useMessages', () => ({
  useMessages: vi.fn(),
}));

vi.mock('../../hooks/queries/messages/useCreateMessage', () => ({
  useCreateMessage: vi.fn(),
}));

vi.mock('../../hooks/queries/messages/useMarkConversationRead', () => ({
  useMarkConversationRead: vi.fn(),
}));

vi.mock('../../hooks/queries/messages/useToggleMessageReaction', () => ({
  useToggleMessageReaction: vi.fn(),
}));

vi.mock('../../hooks/ui/messages/useConversationSocket', () => ({
  useConversationSocket: vi.fn(),
}));

vi.mock('../../hooks/queries/messages/useMessageReactionDetails', () => ({
  useMessageReactionDetails: vi.fn(() => ({
    data: { hearts: [] },
    isLoading: false,
  })),
}));

vi.mock('./AddMembersPanel', () => ({
  AddMembersPanel: () => <div>Add members panel</div>,
}));

const createMessageMutateAsyncMock = vi.fn();
const markReadMutateMock = vi.fn();
const toggleReactionMutateMock = vi.fn();

function queryResult<T>(overrides: Partial<T>) {
  return {
    data: undefined,
    error: null,
    isLoading: false,
    ...overrides,
  } as T;
}

function mutationResult<T>(overrides: Partial<T> = {}) {
  return {
    mutate: vi.fn(),
    mutateAsync: vi.fn(),
    error: null,
    isPending: false,
    ...overrides,
  } as T;
}

describe('ConversationView', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useConversation).mockReturnValue(
      queryResult<ReturnType<typeof useConversation>>({
        data: { conversation },
        isLoading: false,
      }),
    );
    vi.mocked(useMessages).mockReturnValue(
      queryResult<ReturnType<typeof useMessages>>({
        data: { messages: [message], next_before_id: null, has_more: false },
        isLoading: false,
      }),
    );
    vi.mocked(useCreateMessage).mockReturnValue(
      mutationResult<ReturnType<typeof useCreateMessage>>({
        mutateAsync: createMessageMutateAsyncMock,
      }),
    );
    vi.mocked(useMarkConversationRead).mockReturnValue(
      mutationResult<ReturnType<typeof useMarkConversationRead>>({
        mutate: markReadMutateMock,
      }),
    );
    vi.mocked(useToggleMessageReaction).mockReturnValue(
      mutationResult<ReturnType<typeof useToggleMessageReaction>>({
        mutate: toggleReactionMutateMock,
      }),
    );
  });

  it('renders empty state without a selected conversation', () => {
    renderConversationView(null);

    expect(screen.getByText('No conversation selected.')).toBeInTheDocument();
  });

  it('renders messages and marks latest message read', () => {
    renderConversationView(3);

    expect(screen.getByRole('heading', { name: 'bob' })).toBeInTheDocument();
    expect(screen.getByText('Hello')).toBeInTheDocument();
    expect(markReadMutateMock).toHaveBeenCalledWith({
      conversationId: 3,
      messageId: 10,
    });
  });

  it('sends messages from the composer', async () => {
    const user = userEvent.setup();
    createMessageMutateAsyncMock.mockResolvedValue({ message });

    renderConversationView(3);

    await user.type(screen.getByPlaceholderText('Write a message'), 'Hi there');
    await user.click(screen.getByRole('button', { name: 'Send' }));

    expect(createMessageMutateAsyncMock).toHaveBeenCalledWith({
      conversationId: 3,
      body: 'Hi there',
    });
  });

  it('renders load older control when more messages exist', () => {
    vi.mocked(useMessages).mockReturnValue(
      queryResult<ReturnType<typeof useMessages>>({
        data: { messages: [message], next_before_id: 10, has_more: true },
        isLoading: false,
      }),
    );

    renderConversationView(3);

    expect(
      screen.getByRole('button', { name: 'Load older' }),
    ).toBeInTheDocument();
  });
});

function renderConversationView(conversationId: number | null) {
  const queryClient = new QueryClient();

  return render(
    <QueryClientProvider client={queryClient}>
      <ConversationView conversationId={conversationId} currentUserId={1} />
    </QueryClientProvider>,
  );
}
