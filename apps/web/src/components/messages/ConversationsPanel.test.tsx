import { render, screen } from '@testing-library/react';
import type { ApiError, Conversation } from '@forum/shared';
import { describe, expect, it, vi } from 'vitest';
import { ConversationsPanel } from './ConversationsPanel';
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
    'data-unread'?: 'true';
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

describe('ConversationsPanel', () => {
  it('renders error state', () => {
    renderPanel({ error: apiError() });

    expect(
      screen.getByText('Unable to load conversations'),
    ).toBeInTheDocument();
  });

  it('renders loading state', () => {
    renderPanel({ isLoading: true });

    expect(screen.getByText('Loading conversations...')).toBeInTheDocument();
  });

  it('renders empty state', () => {
    renderPanel({ conversations: [] });

    expect(screen.getByText('No conversations yet.')).toBeInTheDocument();
  });

  it('renders conversation list when conversations exist', () => {
    renderPanel({ conversations: [conversation] });

    expect(screen.getByText('bob')).toBeInTheDocument();
    expect(screen.getByText('Hello')).toBeInTheDocument();
  });

  it('passes active conversation and current user to the conversation list', () => {
    const room: Conversation = {
      ...conversation,
      id: 7,
      kind: 'room',
      title: null,
      participants: [
        { id: 1, username: 'alice', role: 'member' },
        { id: 2, username: 'bob', role: 'member' },
        { id: 3, username: 'cara', role: 'member' },
      ],
    };

    renderPanel({
      conversations: [room],
      activeConversationId: 7,
      currentUserId: 1,
    });

    expect(screen.getByText('bob, cara')).toBeInTheDocument();
    expect(screen.getByRole('link')).toHaveAttribute('aria-current', 'page');
  });
});

function renderPanel({
  conversations = [],
  activeConversationId = null,
  currentUserId = 1,
  isLoading = false,
  error = null,
}: {
  conversations?: Conversation[];
  activeConversationId?: number | null;
  currentUserId?: number | null;
  isLoading?: boolean;
  error?: ApiError | null;
} = {}) {
  return render(
    <ConversationsPanel
      conversations={conversations}
      activeConversationId={activeConversationId}
      currentUserId={currentUserId}
      isLoading={isLoading}
      error={error}
    />,
  );
}

function apiError(): ApiError {
  return {
    error: {
      code: 'conversations_failed',
      message: 'Unable to load conversations',
      details: {},
    },
  };
}
