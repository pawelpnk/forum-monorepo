import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiError, Message } from '@forum/shared';
import { ConversationMessagesList } from './ConversationMessagesList';
import { message } from '../../hooks/queries/messages/messageHookTestFixtures';
import { useToggleMessageReaction } from '../../hooks/queries/messages/useToggleMessageReaction';

type UseToggleMessageReactionReturn = ReturnType<
  typeof useToggleMessageReaction
>;

const toggleReactionMutateMock = vi.fn();

vi.mock('../../hooks/queries/messages/useMessageReactionDetails', () => ({
  useMessageReactionDetails: vi.fn(() => ({
    data: { hearts: [] },
    isLoading: false,
  })),
}));

vi.mock('../../hooks/queries/messages/useToggleMessageReaction', () => ({
  useToggleMessageReaction: vi.fn(),
}));

function mutationResult<T>(overrides: Partial<T> = {}) {
  return {
    mutate: toggleReactionMutateMock,
    mutateAsync: vi.fn(),
    error: null,
    isPending: false,
    ...overrides,
  } as T;
}

describe('ConversationMessagesList', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    toggleReactionMutateMock.mockReset();
    vi.mocked(useToggleMessageReaction).mockReturnValue(
      mutationResult<UseToggleMessageReactionReturn>(),
    );
  });

  it('renders messages', () => {
    renderMessagesList({ messages: [message] });

    expect(screen.getByRole('log', { name: 'Messages' })).toBeInTheDocument();
    expect(screen.getByText('Hello')).toBeInTheDocument();
  });

  it('renders empty state', () => {
    renderMessagesList({ messages: [] });

    expect(screen.getByText('No messages yet.')).toBeInTheDocument();
  });

  it('renders Load older when hasMore is true', () => {
    renderMessagesList({ hasMore: true, nextBeforeId: 10 });

    expect(
      screen.getByRole('button', { name: 'Load older' }),
    ).toBeInTheDocument();
  });

  it('calls onLoadOlder', async () => {
    const user = userEvent.setup();
    const onLoadOlder = vi.fn();

    renderMessagesList({ hasMore: true, nextBeforeId: 10, onLoadOlder });

    await user.click(screen.getByRole('button', { name: 'Load older' }));

    expect(onLoadOlder).toHaveBeenCalledOnce();
  });

  it('toggles hearts for messages in the current conversation', async () => {
    const user = userEvent.setup();
    const otherMessage: Message = {
      ...message,
      author: { id: 2, username: 'bob', role: 'member' },
      mine: false,
    };

    renderMessagesList({ messages: [otherMessage] });

    await user.click(screen.getByRole('button', { name: 'Heart message' }));

    expect(toggleReactionMutateMock).toHaveBeenCalledWith({
      conversationId: 3,
      messageId: 10,
    });
  });

  it('shows message reaction errors locally', () => {
    const error: ApiError = {
      error: {
        code: 'validation_error',
        message: 'Reaction failed',
        details: {},
      },
    };

    vi.mocked(useToggleMessageReaction).mockReturnValue(
      mutationResult<UseToggleMessageReactionReturn>({ error }),
    );

    renderMessagesList();

    expect(screen.getByText('Reaction failed')).toBeInTheDocument();
  });
});

function renderMessagesList({
  messages = [message],
  hasMore = false,
  isLoadingMessages = false,
  isLoadingOlder = false,
  nextBeforeId = null,
  onLoadOlder = vi.fn(),
}: {
  messages?: Message[];
  hasMore?: boolean;
  isLoadingMessages?: boolean;
  isLoadingOlder?: boolean;
  nextBeforeId?: number | null;
  onLoadOlder?: () => void;
} = {}) {
  return render(
    <ConversationMessagesList
      messages={messages}
      hasMore={hasMore}
      isLoadingMessages={isLoadingMessages}
      isLoadingOlder={isLoadingOlder}
      nextBeforeId={nextBeforeId}
      messagesRef={createRef<HTMLDivElement>()}
      onScroll={vi.fn()}
      onLoadOlder={onLoadOlder}
      conversationKind="direct"
      conversationId={3}
    />,
  );
}
