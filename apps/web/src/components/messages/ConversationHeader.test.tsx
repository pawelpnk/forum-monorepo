import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { Conversation } from '@forum/shared';
import { ConversationHeader } from './ConversationHeader';
import { conversation } from '../../hooks/queries/messages/messageHookTestFixtures';

describe('ConversationHeader', () => {
  it('renders the conversation title', () => {
    renderHeader({
      conversation: {
        ...conversation,
        participants: [
          { id: 1, username: 'alice', role: 'member', online: false },
          { id: 2, username: 'bob', role: 'member', online: true },
        ],
      },
    });

    expect(screen.getByRole('heading', { name: 'bob' })).toBeInTheDocument();
    expect(screen.getByLabelText('Online')).toBeInTheDocument();
  });

  it('renders direct subtitle', () => {
    renderHeader({ conversation });

    expect(screen.getByText('Direct conversation')).toBeInTheDocument();
  });

  it('renders room subtitle', () => {
    renderHeader({
      conversation: {
        ...conversation,
        kind: 'room',
        title: 'Room',
      },
    });

    expect(screen.getByText('2 people')).toBeInTheDocument();
  });

  it('shows Add members only when allowed', () => {
    renderHeader({
      conversation: {
        ...conversation,
        kind: 'room',
        can_add_members: true,
      },
    });

    expect(
      screen.getByRole('button', { name: 'Add members' }),
    ).toBeInTheDocument();
  });

  it('hides Add members when not allowed', () => {
    renderHeader({
      conversation: {
        ...conversation,
        kind: 'room',
        can_add_members: false,
      },
    });

    expect(
      screen.queryByRole('button', { name: 'Add members' }),
    ).not.toBeInTheDocument();
  });

  it('toggles add members', async () => {
    const user = userEvent.setup();
    const onToggleAddMembers = vi.fn();

    renderHeader({
      conversation: {
        ...conversation,
        kind: 'room',
        can_add_members: true,
      },
      onToggleAddMembers,
    });

    await user.click(screen.getByRole('button', { name: 'Add members' }));

    expect(onToggleAddMembers).toHaveBeenCalledOnce();
  });
});

function renderHeader({
  conversation: currentConversation,
  onToggleAddMembers = vi.fn(),
}: {
  conversation: Conversation | null;
  onToggleAddMembers?: () => void;
}) {
  return render(
    <ConversationHeader
      conversation={currentConversation}
      currentUserId={1}
      showAddMembers={false}
      onToggleAddMembers={onToggleAddMembers}
    />,
  );
}
