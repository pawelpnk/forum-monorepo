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
import { useFetchMessagesPage } from '../../hooks/queries/messages/useFetchMessagesPage';
import { useCreateMessage } from '../../hooks/queries/messages/useCreateMessage';
import { useMarkConversationRead } from '../../hooks/queries/messages/useMarkConversationRead';
import { useToggleMessageReaction } from '../../hooks/queries/messages/useToggleMessageReaction';
import { useAuth } from '../../ui/auth/useAuth';

vi.mock('../../hooks/queries/messages/useConversation', () => ({
  useConversation: vi.fn(),
}));

vi.mock('../../hooks/queries/messages/useMessages', () => ({
  useMessages: vi.fn(),
}));

vi.mock('../../hooks/queries/messages/useFetchMessagesPage', () => ({
  useFetchMessagesPage: vi.fn(),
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

vi.mock('../../ui/auth/useAuth', () => ({
  useAuth: vi.fn(),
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
  AddMembersPanel: ({
    onAdded,
    onCancel,
  }: {
    onAdded?: () => void;
    onCancel: () => void;
  }) => (
    <div>
      <div>Add members panel</div>
      <button type="button" onClick={onCancel}>
        Cancel add members
      </button>
      <button type="button" onClick={onAdded}>
        Finish add members
      </button>
    </div>
  ),
}));

const createMessageMutateAsyncMock = vi.fn();
const fetchMessagesPageMock = vi.fn();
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
    createMessageMutateAsyncMock.mockReset();
    fetchMessagesPageMock.mockReset();
    markReadMutateMock.mockReset();
    toggleReactionMutateMock.mockReset();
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
    vi.mocked(useFetchMessagesPage).mockReturnValue(fetchMessagesPageMock);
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
    vi.mocked(useAuth).mockReturnValue({
      status: 'authenticated',
      user: {
        id: 1,
        email: 'alice@example.com',
        username: 'alice',
        role: 'member',
      },
      setSession: vi.fn(),
      setUser: vi.fn(),
      setStatus: vi.fn(),
      clearSession: vi.fn(),
    });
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

  it('does not enable protected conversation queries while auth is bootstrapping', () => {
    vi.mocked(useAuth).mockReturnValue({
      status: 'bootstrapping',
      user: null,
      setSession: vi.fn(),
      setUser: vi.fn(),
      setStatus: vi.fn(),
      clearSession: vi.fn(),
    });

    renderConversationView(3);

    expect(useConversation).toHaveBeenCalledWith(3, false);
    expect(useMessages).toHaveBeenCalledWith(3, null, false);
  });

  it('renders conversation detail payload arrays used by the header', () => {
    mockConversation({
      ...conversation,
      title: null,
      participants: [
        { id: 1, username: 'alice', role: 'member' },
        { id: 2, username: 'bob', role: 'member', online: true },
      ],
    });

    renderConversationView(3);

    expect(screen.getByRole('heading', { name: 'bob' })).toBeInTheDocument();
    expect(screen.getByText('Direct conversation')).toBeInTheDocument();
  });

  it('passes mobile back actions to the conversation header', async () => {
    const user = userEvent.setup();
    const onBack = vi.fn();

    renderConversationView(3, { showBackButton: true, onBack });

    await user.click(screen.getByRole('button', { name: /Conversations/ }));

    expect(onBack).toHaveBeenCalledOnce();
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

  it('sends messages from the composer with Enter', async () => {
    const user = userEvent.setup();
    createMessageMutateAsyncMock.mockResolvedValue({ message });

    renderConversationView(3);

    await user.type(
      screen.getByPlaceholderText('Write a message'),
      'Hello{enter}',
    );

    expect(createMessageMutateAsyncMock).toHaveBeenCalledWith({
      conversationId: 3,
      body: 'Hello',
    });
  });

  it('keeps Shift+Enter as a newline without submitting', async () => {
    const user = userEvent.setup();

    renderConversationView(3);

    const textarea = screen.getByPlaceholderText('Write a message');
    await user.click(textarea);
    await user.type(textarea, 'Line one');
    await user.keyboard('{Shift>}{Enter}{/Shift}');
    await user.type(textarea, 'Line two');

    expect(textarea).toHaveValue('Line one\nLine two');
    expect(createMessageMutateAsyncMock).not.toHaveBeenCalled();
  });

  it('does not submit whitespace-only messages with Enter', async () => {
    const user = userEvent.setup();

    renderConversationView(3);

    await user.type(
      screen.getByPlaceholderText('Write a message'),
      '   {enter}',
    );

    expect(createMessageMutateAsyncMock).not.toHaveBeenCalled();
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

  it('toggles message hearts with the current conversation id', async () => {
    const user = userEvent.setup();
    vi.mocked(useMessages).mockReturnValue(
      queryResult<ReturnType<typeof useMessages>>({
        data: {
          messages: [
            {
              ...message,
              author: { id: 2, username: 'bob', role: 'member' },
              mine: false,
            },
          ],
          next_before_id: null,
          has_more: false,
        },
        isLoading: false,
      }),
    );

    renderConversationView(3);

    await user.click(screen.getByRole('button', { name: 'Heart message' }));

    expect(toggleReactionMutateMock).toHaveBeenCalledWith({
      conversationId: 3,
      messageId: 10,
    });
  });

  it('loads older messages with the current conversation and before id', async () => {
    const user = userEvent.setup();
    const olderMessage = {
      ...message,
      id: 9,
      body: 'Earlier hello',
    };
    fetchMessagesPageMock.mockResolvedValue({
      messages: [olderMessage],
      next_before_id: null,
      has_more: false,
    });
    vi.mocked(useMessages).mockReturnValue(
      queryResult<ReturnType<typeof useMessages>>({
        data: { messages: [message], next_before_id: 10, has_more: true },
        isLoading: false,
      }),
    );

    renderConversationView(3);

    await user.click(screen.getByRole('button', { name: 'Load older' }));

    expect(fetchMessagesPageMock).toHaveBeenCalledWith(3, 10);
    expect(await screen.findByText('Earlier hello')).toBeInTheDocument();
  });

  it('renders older message load errors through the conversation error state', async () => {
    const user = userEvent.setup();
    fetchMessagesPageMock.mockRejectedValue(new Error('Older messages failed'));
    vi.mocked(useMessages).mockReturnValue(
      queryResult<ReturnType<typeof useMessages>>({
        data: { messages: [message], next_before_id: 10, has_more: true },
        isLoading: false,
      }),
    );

    renderConversationView(3);

    await user.click(screen.getByRole('button', { name: 'Load older' }));

    expect(fetchMessagesPageMock).toHaveBeenCalledWith(3, 10);
    expect(
      await screen.findByText('Older messages failed'),
    ).toBeInTheDocument();
  });

  it('keeps the message stream scrollable and composer visible with many messages', () => {
    const messages = Array.from({ length: 40 }, (_, index) => ({
      ...message,
      id: index + 1,
      body: `Message ${index + 1}`,
    }));
    vi.mocked(useMessages).mockReturnValue(
      queryResult<ReturnType<typeof useMessages>>({
        data: { messages, next_before_id: 1, has_more: true },
        isLoading: false,
      }),
    );

    renderConversationView(3);

    expect(screen.getByRole('log', { name: 'Messages' })).toHaveClass(
      'min-h-0',
      'flex-1',
      'overflow-y-auto',
    );
    expect(screen.getByPlaceholderText('Write a message')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Load older' }),
    ).toBeInTheDocument();
  });

  it('shows add members action for room creators', () => {
    mockConversation({
      ...conversation,
      kind: 'room',
      title: 'Room',
      can_add_members: true,
    });

    renderConversationView(3);

    expect(
      screen.getByRole('button', { name: 'Add members' }),
    ).toBeInTheDocument();
    expect(screen.queryByText('Add members panel')).not.toBeInTheDocument();
  });

  it('does not show add members action for non-creators', () => {
    mockConversation({
      ...conversation,
      kind: 'room',
      title: 'Room',
      can_add_members: false,
    });

    renderConversationView(3);

    expect(
      screen.queryByRole('button', { name: 'Add members' }),
    ).not.toBeInTheDocument();
  });

  it('does not show add members action for direct conversations', () => {
    mockConversation({
      ...conversation,
      kind: 'direct',
      can_add_members: true,
    });

    renderConversationView(3);

    expect(
      screen.queryByRole('button', { name: 'Add members' }),
    ).not.toBeInTheDocument();
  });

  it('opens and cancels the add members form', async () => {
    const user = userEvent.setup();
    mockConversation({
      ...conversation,
      kind: 'room',
      title: 'Room',
      can_add_members: true,
    });

    renderConversationView(3);

    await user.click(screen.getByRole('button', { name: 'Add members' }));
    expect(screen.getByText('Add members panel')).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: 'Cancel add members' }),
    );
    expect(screen.queryByText('Add members panel')).not.toBeInTheDocument();
  });

  it('closes the add members form after successful add', async () => {
    const user = userEvent.setup();
    mockConversation({
      ...conversation,
      kind: 'room',
      title: 'Room',
      can_add_members: true,
    });

    renderConversationView(3);

    await user.click(screen.getByRole('button', { name: 'Add members' }));
    await user.click(
      screen.getByRole('button', { name: 'Finish add members' }),
    );

    expect(screen.queryByText('Add members panel')).not.toBeInTheDocument();
  });
});

function mockConversation(
  currentConversation: NonNullable<
    ReturnType<typeof useConversation>['data']
  >['conversation'],
) {
  vi.mocked(useConversation).mockReturnValue(
    queryResult<ReturnType<typeof useConversation>>({
      data: { conversation: currentConversation },
      isLoading: false,
    }),
  );
}

function renderConversationView(
  conversationId: number | null,
  props: {
    showBackButton?: boolean;
    onBack?: () => void;
  } = {},
) {
  const queryClient = new QueryClient();

  return render(
    <QueryClientProvider client={queryClient}>
      <ConversationView
        conversationId={conversationId}
        currentUserId={1}
        {...props}
      />
    </QueryClientProvider>,
  );
}
