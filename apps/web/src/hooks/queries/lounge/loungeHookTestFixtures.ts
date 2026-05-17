import type { LoungePost, LoungeReply } from '@forum/shared';

export const loungePost: LoungePost = {
  id: 7,
  body: 'Lounge post body',
  created_at: '2026-05-09T10:00:00.000Z',
  author: {
    id: 1,
    username: 'alice',
    role: 'member',
  },
  mentioned_users: [],
  reaction_score: 0,
  my_reaction: null,
  can_react: true,
  can_edit: false,
  can_delete: false,
  bookmarked: false,
  can_bookmark: false,
  subscribed: false,
  can_subscribe: false,
  replies_count: 1,
};

export const loungeReply: LoungeReply = {
  id: 5,
  lounge_post_id: 7,
  body: 'Reply body',
  created_at: '2026-05-09T10:05:00.000Z',
  author: {
    id: 1,
    username: 'alice',
    role: 'member',
  },
  mentioned_users: [],
  reaction_score: 0,
  my_reaction: null,
  can_react: true,
  can_edit: false,
  can_delete: false,
  bookmarked: false,
  can_bookmark: false,
};
