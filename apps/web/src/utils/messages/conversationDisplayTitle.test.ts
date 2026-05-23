import { describe, expect, it } from 'vitest';
import type { Conversation } from '@forum/shared';
import { conversationDisplayTitle } from './conversationDisplayTitle';

const baseConversation: Conversation = {
  id: 1,
  kind: 'direct',
  title: null,
  participants: [
    { id: 1, username: 'alice', role: 'member' },
    { id: 2, username: 'bob', role: 'member' },
  ],
  created_by_id: 1,
  last_message: null,
  unread_count: 0,
  updated_at: '2026-05-22T10:00:00Z',
};

describe('conversationDisplayTitle', () => {
  it('returns the other participant username for a direct conversation', () => {
    expect(conversationDisplayTitle(baseConversation, 1)).toBe('bob');
  });

  it('falls back to title for a direct conversation', () => {
    const conversation: Conversation = {
      ...baseConversation,
      title: 'Saved title',
      participants: [{ id: 1, username: 'alice', role: 'member' }],
    };

    expect(conversationDisplayTitle(conversation, 1)).toBe('Saved title');
  });

  it('falls back to Direct message for a direct conversation', () => {
    const conversation: Conversation = {
      ...baseConversation,
      participants: [{ id: 1, username: 'alice', role: 'member' }],
    };

    expect(conversationDisplayTitle(conversation, 1)).toBe('Direct message');
  });

  it('returns non-empty title for a room conversation', () => {
    const conversation: Conversation = {
      ...baseConversation,
      kind: 'room',
      title: 'Project room',
    };

    expect(conversationDisplayTitle(conversation, 1)).toBe('Project room');
  });

  it('joins room participant usernames excluding current user when title is missing', () => {
    const conversation: Conversation = {
      ...baseConversation,
      kind: 'room',
      participants: [
        { id: 1, username: 'alice', role: 'member' },
        { id: 2, username: 'bob', role: 'member' },
        { id: 3, username: 'cara', role: 'member' },
      ],
    };

    expect(conversationDisplayTitle(conversation, 1)).toBe('bob, cara');
  });

  it('handles null currentUserId', () => {
    expect(conversationDisplayTitle(baseConversation, null)).toBe('alice');
  });
});
