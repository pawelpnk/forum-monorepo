import { render, screen, within } from '@testing-library/react';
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
    ...props
  }: {
    children: React.ReactNode;
    to: string;
    params: Record<string, string>;
    className?: string;
    'aria-current'?: 'page';
  }) => (
    <a
      href={to.replace('$conversationId', params.conversationId)}
      className={className}
      {...props}
    >
      {children}
    </a>
  ),
}));

describe('ConversationList', () => {
  it('renders direct title, last message preview, and unread count', () => {
    const onlineConversation: Conversation = {
      ...conversation,
      participants: [
        { id: 1, username: 'alice', role: 'member', online: false },
        { id: 2, username: 'bob', role: 'member', online: true },
      ],
    };

    render(
      <ConversationList
        conversations={[onlineConversation]}
        activeConversationId={3}
        currentUserId={1}
      />,
    );

    expect(screen.getByText('bob')).toBeInTheDocument();
    expect(screen.getByText('Hello')).toBeInTheDocument();
    const conversationLink = screen.getByRole('link');
    expect(within(conversationLink).getByText('1')).toBeInTheDocument();
    expect(conversationLink).toHaveAttribute('href', '/messages/3');
    expect(conversationLink).toHaveAttribute('aria-current', 'page');
    expect(screen.getByLabelText('Online')).toBeInTheDocument();
  });

  it('marks unread conversations without losing active selection', () => {
    const otherConversation: Conversation = {
      ...conversation,
      id: 4,
      unread_count: 3,
      last_message: {
        ...conversation.last_message!,
        id: 11,
        body: 'Newer message',
      },
    };

    render(
      <ConversationList
        conversations={[conversation, otherConversation]}
        activeConversationId={3}
        currentUserId={1}
      />,
    );

    expect(screen.getByRole('link', { name: /Hello/ })).toHaveAttribute(
      'aria-current',
      'page',
    );
    const unreadConversationLink = screen.getByRole('link', {
      name: /Newer message/,
    });
    expect(within(unreadConversationLink).getByText('3')).toBeInTheDocument();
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
