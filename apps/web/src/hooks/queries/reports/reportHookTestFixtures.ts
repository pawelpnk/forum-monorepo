import type {
  AdminContentReport,
  ContentReport,
  ReportsResponse,
} from '@forum/shared';

export const contentReport: ContentReport = {
  id: 11,
  status: 'pending',
  reportable_type: 'Post',
  reportable_id: 7,
  reason: 'Spam',
  created_at: '2026-05-26T12:00:00.000Z',
};

export const adminContentReport: AdminContentReport = {
  ...contentReport,
  reviewed_at: null,
  resolution_note: null,
  reporter: {
    id: 2,
    username: 'reporter',
    role: 'member',
    avatar_url: null,
  },
  reviewed_by: null,
  reportable: {
    type: 'Post',
    id: 7,
    body: 'Reported body',
    excerpt: 'Reported body',
    url: '/topics/1/posts?page=1#post-7',
    deleted: false,
    author: {
      id: 3,
      username: 'author',
      role: 'member',
      avatar_url: null,
    },
  },
};

export const reportsResponse: ReportsResponse = {
  reports: [adminContentReport],
};
