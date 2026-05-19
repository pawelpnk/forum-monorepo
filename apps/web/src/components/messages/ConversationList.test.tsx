import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { Conversation } from '@forum/shared';
import { ConversationList } from './ConversationList';
import { conversation } from '../../hooks/queries/messages/messageHookTestFixtures';

vi.mock('@tanstack/react-router', () => ({
  Link: ({
    children,
    to,
    params,
    className,
  }: {
    children: React.ReactNode;
    to: string;
    params: Record<string, string>;
    className?: string;
  }) => (
    <a
      href={to.replace('$conversationId', params.conversationId)}
      className={className}
    >
      {children}
    </a>
  ),
}));

describe('ConversationList', () => {
  it('renders direct title, last message preview, and unread count', () => {
    render(
      <ConversationList
        conversations={[conversation]}
        activeConversationId={3}
        currentUserId={1}
      />,
    );

    expect(screen.getByText('bob')).toBeInTheDocument();
    expect(screen.getByText('Hello')).toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByRole('link')).toHaveAttribute('href', '/messages/3');
  });

  it('renders room title from participant names when title is missing', () => {
    const room: Conversation = {
      ...conversation,
      kind: 'room',
      title: null,
      unread_count: 0,
      participants: [
        { id: 1, username: 'alice', role: 'member' },
        { id: 2, username: 'bob', role: 'member' },
        { id: 3, username: 'cara', role: 'member' },
      ],
    };

    render(
      <ConversationList
        conversations={[room]}
        activeConversationId={null}
        currentUserId={1}
      />,
    );

    expect(screen.getByText('bob, cara')).toBeInTheDocument();
    expect(screen.getByText('3 people')).toBeInTheDocument();
  });
});
