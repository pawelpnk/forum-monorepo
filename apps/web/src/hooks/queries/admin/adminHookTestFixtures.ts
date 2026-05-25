import type { AdminUser, UserRestriction } from '@forum/shared';

export const userRestriction: UserRestriction = {
  id: 9,
  kind: 'posting_ban',
  reason: 'Spam',
  starts_at: '2026-05-23T10:00:00.000Z',
  expires_at: '2026-05-24T10:00:00.000Z',
  revoked_at: null,
  metadata: {
    forum: true,
    lounge: false,
    messaging: true,
  },
  created_at: '2026-05-23T10:00:00.000Z',
  permanent: false,
  active: true,
  blocked_areas: ['forum', 'messaging'],
  moderator: {
    id: 1,
    username: 'admin',
    role: 'admin',
  },
  revoked_by: null,
};

export const adminUser: AdminUser = {
  id: 7,
  email: 'member@example.com',
  username: 'member',
  role: 'member',
  created_at: '2026-05-22T10:00:00.000Z',
  active_restrictions: [userRestriction],
  restrictions: [userRestriction],
};
