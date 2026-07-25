import type { Notification } from '@forum/shared';

export function buildNotificationTarget(notification: Notification) {
  const topicId = notification.metadata.topic_id;
  const postId = notification.metadata.post_id;
  const postPage = notification.metadata.post_page;
  const loungePostId = notification.metadata.lounge_post_id;
  const loungeReplyId = notification.metadata.lounge_reply_id;
  const targetType = notification.metadata.target_type;

  if (targetType === 'lounge_post' && typeof loungePostId === 'number') {
    return {
      to: '/lounge/posts/$loungePostId',
      params: { loungePostId: String(loungePostId) },
    } as const;
  }

  if (
    targetType === 'lounge_reply' &&
    typeof loungePostId === 'number' &&
    typeof loungeReplyId === 'number'
  ) {
    return {
      to: '/lounge/posts/$loungePostId',
      params: { loungePostId: String(loungePostId) },
      hash: `lounge-reply-${loungeReplyId}`,
    } as const;
  }

  if (targetType === 'lounge_reply' && typeof loungeReplyId === 'number') {
    return {
      to: '/lounge',
      hash: `lounge-reply-${loungeReplyId}`,
    } as const;
  }

  if (typeof topicId === 'number') {
    return {
      to: '/topics/$topicId/posts',
      params: { topicId: String(topicId) },
      search: typeof postPage === 'number' ? { page: postPage } : undefined,
      hash: typeof postId === 'number' ? `post-${postId}` : undefined,
    } as const;
  }

  return null;
}
