import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Message } from '@forum/shared';
import { ConversationMessagesList } from './ConversationMessagesList';
import { message } from '../../hooks/queries/messages/messageHookTestFixtures';

vi.mock('../../hooks/queries/messages/useMessageReactionDetails', () => ({
  useMessageReactionDetails: vi.fn(() => ({
    data: { hearts: [] },
    isLoading: false,
  })),
}));

describe('ConversationMessagesList', () => {
  beforeEach(() => {
    vi.clearAllMocks();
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

  it('passes heart toggle to MessageItem', async () => {
    const user = userEvent.setup();
    const onToggleHeart = vi.fn();
    const otherMessage: Message = {
      ...message,
      author: { id: 2, username: 'bob', role: 'member' },
      mine: false,
    };

    renderMessagesList({ messages: [otherMessage], onToggleHeart });

    await user.click(screen.getByRole('button', { name: 'Heart message' }));

    expect(onToggleHeart).toHaveBeenCalledWith(10);
  });
});

function renderMessagesList({
  messages = [message],
  hasMore = false,
  isLoadingMessages = false,
  isLoadingOlder = false,
  nextBeforeId = null,
  onLoadOlder = vi.fn(),
  onToggleHeart = vi.fn(),
}: {
  messages?: Message[];
  hasMore?: boolean;
  isLoadingMessages?: boolean;
  isLoadingOlder?: boolean;
  nextBeforeId?: number | null;
  onLoadOlder?: () => void;
  onToggleHeart?: (messageId: number) => void;
}) {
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
      onToggleHeart={onToggleHeart}
      reactionPending={false}
    />,
  );
}
