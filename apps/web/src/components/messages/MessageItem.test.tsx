import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MessageItem } from './MessageItem';
import { message } from '../../hooks/queries/messages/messageHookTestFixtures';

vi.mock('../../hooks/queries/messages/useMessageReactionDetails', () => ({
  useMessageReactionDetails: vi.fn(() => ({
    data: { hearts: [{ id: 2, username: 'bob' }] },
    isLoading: false,
  })),
}));

describe('MessageItem', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders message body, timestamp, heart button, and seen status', async () => {
    const user = userEvent.setup();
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

    await user.click(screen.getByRole('button', { name: 'Heart' }));

    expect(onToggleHeart).toHaveBeenCalledWith(10);
  });

  it('renders room read details and reaction users', async () => {
    const user = userEvent.setup();

    render(
      <MessageItem
        conversationKind="room"
        message={{ ...message, heart_count: 1 }}
        onToggleHeart={vi.fn()}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Seen details' }));
    expect(screen.getByText('Read by')).toBeInTheDocument();
    expect(screen.getByText('Unread by')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '1 hearts' }));
    expect(screen.getByText('Hearts')).toBeInTheDocument();
    expect(screen.getAllByText('bob').length).toBeGreaterThan(0);
  });
});
