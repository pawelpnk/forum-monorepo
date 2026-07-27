import type { Notification } from '@forum/shared';

type LoungePostNotificationTarget = {
  to: '/lounge/posts/$loungePostId';
  params: {
    loungePostId: string;
  };
};

type LoungeReplyNotificationTarget = {
  to: '/lounge/posts/$loungePostId';
  params: {
    loungePostId: string;
  };
  hash: string;
};

type LoungeReplyFallbackNotificationTarget = {
  to: '/lounge';
  hash: string;
};

type TopicNotificationTarget = {
  to: '/topics/$topicId/posts';
  params: {
    topicId: string;
  };
  search?: {
    page: number;
  };
  hash?: string;
};

export type NotificationNavigationTarget =
  | LoungePostNotificationTarget
  | LoungeReplyNotificationTarget
  | LoungeReplyFallbackNotificationTarget
  | TopicNotificationTarget;

const LOUNGE_POST_TARGET_TYPE = 'lounge_post';
const LOUNGE_REPLY_TARGET_TYPE = 'lounge_reply';

export function notificationNavigationTargetFor(
  notification: Notification,
): NotificationNavigationTarget | null {
  const topicId = notification.metadata.topic_id;
  const postId = notification.metadata.post_id;
  const postPage = notification.metadata.post_page;
  const loungePostId = notification.metadata.lounge_post_id;
  const loungeReplyId = notification.metadata.lounge_reply_id;
  const targetType = notification.metadata.target_type;

  const hasLoungePostTarget =
    targetType === LOUNGE_POST_TARGET_TYPE && typeof loungePostId === 'number';

  if (hasLoungePostTarget) {
    return {
      to: '/lounge/posts/$loungePostId',
      params: { loungePostId: String(loungePostId) },
    };
  }

  const hasLoungeReplyPostTarget =
    targetType === LOUNGE_REPLY_TARGET_TYPE &&
    typeof loungePostId === 'number' &&
    typeof loungeReplyId === 'number';

  if (hasLoungeReplyPostTarget) {
    return {
      to: '/lounge/posts/$loungePostId',
      params: { loungePostId: String(loungePostId) },
      hash: loungeReplyHash(loungeReplyId),
    };
  }

  const hasLoungeReplyFallbackTarget =
    targetType === LOUNGE_REPLY_TARGET_TYPE &&
    typeof loungeReplyId === 'number';

  if (hasLoungeReplyFallbackTarget) {
    return {
      to: '/lounge',
      hash: loungeReplyHash(loungeReplyId),
    };
  }

  if (typeof topicId !== 'number') return null;

  return {
    to: '/topics/$topicId/posts',
    params: { topicId: String(topicId) },
    search: typeof postPage === 'number' ? { page: postPage } : undefined,
    hash: typeof postId === 'number' ? postHash(postId) : undefined,
  };
}

function loungeReplyHash(loungeReplyId: number) {
  return `lounge-reply-${loungeReplyId}`;
}

function postHash(postId: number) {
  return `post-${postId}`;
}
