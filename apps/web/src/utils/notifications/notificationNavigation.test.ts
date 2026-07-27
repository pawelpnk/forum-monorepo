import { describe, expect, it } from 'vitest';
import type { Notification, NotificationMetadata } from '@forum/shared';
import { notificationNavigationTargetFor } from './notificationNavigation';

describe('notificationNavigationTargetFor', () => {
  it('builds a lounge post target', () => {
    expect(
      notificationNavigationTargetFor(
        notificationWithMetadata({
          lounge_post_id: 4,
          target_type: 'lounge_post',
        }),
      ),
    ).toEqual({
      to: '/lounge/posts/$loungePostId',
      params: { loungePostId: '4' },
    });
  });

  it('builds a lounge reply target with its parent post', () => {
    expect(
      notificationNavigationTargetFor(
        notificationWithMetadata({
          lounge_post_id: 4,
          lounge_reply_id: 8,
          target_type: 'lounge_reply',
        }),
      ),
    ).toEqual({
      to: '/lounge/posts/$loungePostId',
      params: { loungePostId: '4' },
      hash: 'lounge-reply-8',
    });
  });

  it('builds a lounge reply fallback target without a parent post', () => {
    expect(
      notificationNavigationTargetFor(
        notificationWithMetadata({
          lounge_reply_id: 8,
          target_type: 'lounge_reply',
        }),
      ),
    ).toEqual({
      to: '/lounge',
      hash: 'lounge-reply-8',
    });
  });

  it('builds a topic target', () => {
    expect(
      notificationNavigationTargetFor(
        notificationWithMetadata({ topic_id: 7 }),
      ),
    ).toEqual({
      to: '/topics/$topicId/posts',
      params: { topicId: '7' },
      search: undefined,
      hash: undefined,
    });
  });

  it('builds a topic target with a post page', () => {
    expect(
      notificationNavigationTargetFor(
        notificationWithMetadata({
          topic_id: 7,
          post_page: 2,
        }),
      ),
    ).toEqual({
      to: '/topics/$topicId/posts',
      params: { topicId: '7' },
      search: { page: 2 },
      hash: undefined,
    });
  });

  it('builds a topic target with a post hash', () => {
    expect(
      notificationNavigationTargetFor(
        notificationWithMetadata({
          topic_id: 7,
          post_id: 9,
        }),
      ),
    ).toEqual({
      to: '/topics/$topicId/posts',
      params: { topicId: '7' },
      search: undefined,
      hash: 'post-9',
    });
  });

  it('returns null for unsupported metadata', () => {
    expect(
      notificationNavigationTargetFor(
        notificationWithMetadata({
          target_type: 'unsupported',
        }),
      ),
    ).toBeNull();
  });
});

function notificationWithMetadata(
  metadata: NotificationMetadata,
): Notification {
  return {
    id: 3,
    kind: 'mention',
    read_at: null,
    created_at: '2026-05-03T10:00:00.000Z',
    metadata,
    notifiable_type: 'Post',
    notifiable_id: 9,
    actor: {
      id: 2,
      username: 'alice',
    },
  };
}
