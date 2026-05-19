import type { Conversation, Message } from '@forum/shared';

export const message: Message = {
  id: 10,
  conversation_id: 3,
  body: 'Hello',
  author: {
    id: 1,
    username: 'alice',
    role: 'member',
  },
  created_at: '2026-05-17T10:00:00Z',
  mine: true,
  heart_count: 0,
  hearted_by_current_user: false,
  read_by: [{ id: 1, username: 'alice' }],
  unread_by: [{ id: 2, username: 'bob' }],
};

export const conversation: Conversation = {
  id: 3,
  kind: 'direct',
  title: 'bob',
  participants: [
    { id: 1, username: 'alice', role: 'member' },
    { id: 2, username: 'bob', role: 'member' },
  ],
  created_by_id: 1,
  last_message: {
    id: 10,
    body: 'Hello',
    author: {
      id: 1,
      username: 'alice',
      role: 'member',
    },
    created_at: '2026-05-17T10:00:00Z',
  },
  unread_count: 1,
  updated_at: '2026-05-17T10:00:00Z',
  can_add_members: false,
};
