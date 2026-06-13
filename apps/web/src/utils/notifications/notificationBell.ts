import type { Notification } from '@forum/shared';

export function describeNotification(notification: Notification): string {
  if (notification.kind === 'reply') {
    return 'replied to your lounge post';
  }

  if (notification.kind === 'mention') {
    return 'mentioned you';
  }

  if (notification.kind === 'topic_subscription') {
    return 'posted in a topic you follow';
  }

  if (notification.kind === 'lounge_post_subscription') {
    return 'replied in a lounge post you follow';
  }

  if (notification.kind === 'followed_user_post') {
    return 'created new content';
  }

  return 'New notification';
}

export function excerptFor(notification: Notification): string | null {
  const excerpt = notification.metadata.excerpt;

  return typeof excerpt === 'string' && excerpt.length > 0 ? excerpt : null;
}

export function isChatNotification(notification: Notification): boolean {
  return (
    notification.kind === 'message' ||
    notification.kind === 'content_report' ||
    notification.metadata.target_type === 'conversation' ||
    notification.metadata.target_type === 'admin_report'
  );
}
