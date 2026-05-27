import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MessageItem } from './MessageItem';
import { message } from '../../hooks/queries/messages/messageHookTestFixtures';

const useMessageReactionDetailsMock = vi.hoisted(() =>
  vi.fn(() => ({
    data: { hearts: [{ id: 2, username: 'bob' }] },
    isLoading: false,
  })),
);

vi.mock('../../hooks/queries/messages/useMessageReactionDetails', () => ({
  useMessageReactionDetails: useMessageReactionDetailsMock,
}));

describe('MessageItem', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useMessageReactionDetailsMock.mockReturnValue({
      data: { hearts: [{ id: 2, username: 'bob' }] },
      isLoading: false,
    });
  });

  it('renders own message body, timestamp, and seen status without heart action', () => {
    const onToggleHeart = vi.fn();

    render(
      <MessageItem
        conversationKind="direct"
        message={{
          ...message,
          read_by: [
            { id: 1, username: 'alice' },
            { id: 2, username: 'bob' },
          ],
          unread_by: [],
        }}
        onToggleHeart={onToggleHeart}
      />,
    );

    expect(screen.getByText('Hello')).toBeInTheDocument();
    expect(screen.getByText(/Seen/)).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Heart message' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Remove heart' }),
    ).not.toBeInTheDocument();
  });

  it('renders sent status for own direct messages that have not been read', () => {
    render(
      <MessageItem
        conversationKind="direct"
        message={{
          ...message,
          read_by: [{ id: 1, username: 'alice' }],
          unread_by: [{ id: 2, username: 'bob' }],
        }}
        onToggleHeart={vi.fn()}
      />,
    );

    expect(screen.getByText(/Sent/)).toBeInTheDocument();
  });

  it('toggles hearts for messages from other users', async () => {
    const user = userEvent.setup();
    const onToggleHeart = vi.fn();

    render(
      <MessageItem
        conversationKind="direct"
        message={{
          ...message,
          author: { id: 2, username: 'bob', role: 'member', online: true },
          mine: false,
        }}
        onToggleHeart={onToggleHeart}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Heart message' }));

    expect(onToggleHeart).toHaveBeenCalledWith(10);
    expect(screen.getByLabelText('Online')).toBeInTheDocument();
    expect(screen.queryByText(/Last seen/)).not.toBeInTheDocument();
  });

  it('renders room read details and reaction users', async () => {
    const user = userEvent.setup();
    useMessageReactionDetailsMock.mockReturnValue({
      data: {
        hearts: [
          { id: 3, username: 'cara' },
          { id: 4, username: 'dana' },
        ],
      },
      isLoading: false,
    });

    render(
      <MessageItem
        conversationKind="room"
        message={{
          ...message,
          author: { id: 2, username: 'bob', role: 'member' },
          mine: false,
          heart_count: 1,
          read_by: [
            { id: 1, username: 'alice' },
            { id: 2, username: 'bob' },
          ],
          unread_by: [{ id: 3, username: 'cara' }],
        }}
        onToggleHeart={vi.fn()}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Show seen details' }));
    expect(screen.getByText('Read by')).toBeInTheDocument();
    expect(screen.getByText('alice, bob')).toBeInTheDocument();
    expect(screen.getByText('Unread by')).toBeInTheDocument();
    expect(screen.getByText('cara')).toBeInTheDocument();

    const countButton = screen.getByRole('button', {
      name: 'Show heart reactions',
    });
    expect(countButton).toHaveTextContent('1');
    expect(countButton).toHaveClass('absolute');
    expect(countButton).toHaveClass('text-[10px]');
    expect(screen.queryByText('1 hearts')).not.toBeInTheDocument();

    await user.click(countButton);
    expect(screen.getByText('Hearts')).toBeInTheDocument();
    expect(screen.getByText('cara, dana')).toBeInTheDocument();
  });

  it('renders reaction details loading state', async () => {
    const user = userEvent.setup();
    useMessageReactionDetailsMock.mockReturnValue({
      data: { hearts: [] },
      isLoading: true,
    });

    render(
      <MessageItem
        conversationKind="room"
        message={{
          ...message,
          author: { id: 2, username: 'bob', role: 'member' },
          mine: false,
          heart_count: 1,
        }}
        onToggleHeart={vi.fn()}
      />,
    );

    await user.click(
      screen.getByRole('button', { name: 'Show heart reactions' }),
    );

    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });
});
