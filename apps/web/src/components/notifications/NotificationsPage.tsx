import type { Notification } from '@forum/shared';
import { Link, useNavigate } from '@tanstack/react-router';
import { useInfiniteNotifications } from '../../hooks/queries/notifications/useInfiniteNotifications';
import { useMarkNotificationRead } from '../../hooks/queries/notifications/useMarkNotificationRead';
import { AuthenticatedOnly } from '../../ui/auth/AuthenticatedOnly';
import { useAuth } from '../../ui/auth/useAuth';
import { Button } from '../../ui/primitives/button/Button';
import { EmptyState } from '../../ui/feedback/EmptyState';
import { ErrorState } from '../../ui/feedback/ErrorState';

const pageClass = 'mx-auto w-full max-w-3xl';
const titleClass =
  'text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50';
const subtitleClass = 'mt-2 text-sm text-zinc-600 dark:text-zinc-400';
const listClass = 'mt-8 space-y-3';
const itemBaseClass = 'rounded-xl border p-4';
const unreadItemClass =
  'border-zinc-300 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900';
const readItemClass =
  'border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950';
const actorLinkClass =
  'font-medium text-sky-700 transition hover:text-sky-800 dark:text-sky-300 dark:hover:text-sky-200';
const itemTitleClass = 'mt-1 text-sm text-zinc-900 dark:text-zinc-100';
const itemBodyClass = 'mt-2 text-sm text-zinc-600 dark:text-zinc-400';
const itemFooterClass = 'mt-3 flex items-center justify-between gap-3';
const itemMetaClass = 'text-xs text-zinc-500 dark:text-zinc-500';
const loadMoreWrapperClass = 'mt-6 flex justify-center';
const loadingClass = 'mt-8 text-sm text-zinc-600 dark:text-zinc-400';

export function NotificationsPage() {
  return (
    <AuthenticatedOnly>
      <NotificationsPageContent />
    </AuthenticatedOnly>
  );
}

function NotificationsPageContent() {
  const navigate = useNavigate();
  const { status } = useAuth();
  const isAuthenticated = status === 'authenticated';
  const notifications = useInfiniteNotifications(isAuthenticated);
  const markRead = useMarkNotificationRead();
  const error = notifications.error ?? markRead.error;

  async function openNotification(notification: Notification) {
    if (notification.read_at === null) {
      await markRead.mutateAsync(notification.id);
    }

    await navigateForNotification(notification);
  }

  async function navigateForNotification(notification: Notification) {
    const topicId = notification.metadata.topic_id;
    const postId = notification.metadata.post_id;
    const postPage = notification.metadata.post_page;
    const loungePostId = notification.metadata.lounge_post_id;
    const loungeReplyId = notification.metadata.lounge_reply_id;
    const targetType = notification.metadata.target_type;

    if (targetType === 'lounge_post' && typeof loungePostId === 'number') {
      await navigate({
        to: '/lounge/posts/$loungePostId',
        params: { loungePostId: String(loungePostId) },
      });
      return;
    }

    if (
      targetType === 'lounge_reply' &&
      typeof loungePostId === 'number' &&
      typeof loungeReplyId === 'number'
    ) {
      await navigate({
        to: '/lounge/posts/$loungePostId',
        params: { loungePostId: String(loungePostId) },
        hash: `lounge-reply-${loungeReplyId}`,
      });
      return;
    }

    if (targetType === 'lounge_reply' && typeof loungeReplyId === 'number') {
      await navigate({ to: '/lounge', hash: `lounge-reply-${loungeReplyId}` });
      return;
    }

    if (typeof topicId === 'number') {
      await navigate({
        to: '/topics/$topicId/posts',
        params: { topicId: String(topicId) },
        search: typeof postPage === 'number' ? { page: postPage } : undefined,
        hash: typeof postId === 'number' ? `post-${postId}` : undefined,
      });
    }
  }

  return (
    <div className={pageClass}>
      <h1 className={titleClass}>Notifications</h1>
      <p className={subtitleClass}>Review your latest forum updates.</p>

      {error && <ErrorState error={error} />}

      {!error && notifications.isLoading && (
        <p className={loadingClass}>Loading notifications...</p>
      )}

      {!error &&
        !notifications.isLoading &&
        notifications.notifications.length === 0 && (
          <div className={listClass}>
            <EmptyState title="No notifications yet." />
          </div>
        )}

      {!error && notifications.notifications.length > 0 && (
        <>
          <ul className={listClass}>
            {notifications.notifications.map((notification) => (
              <li key={notification.id}>
                <article
                  className={`${itemBaseClass} ${
                    notification.read_at === null
                      ? unreadItemClass
                      : readItemClass
                  }`}
                >
                  <Link
                    to="/users/$username"
                    params={{ username: notification.actor.username }}
                    className={actorLinkClass}
                  >
                    {notification.actor.username}
                  </Link>
                  <div className={itemTitleClass}>
                    {describeNotification(notification)}
                  </div>
                  {excerptFor(notification) && (
                    <div className={itemBodyClass}>
                      {excerptFor(notification)}
                    </div>
                  )}
                  <div className={itemFooterClass}>
                    <span className={itemMetaClass}>
                      {notification.read_at === null ? 'Unread' : 'Read'}
                    </span>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => void openNotification(notification)}
                      disabled={markRead.isPending}
                    >
                      Open
                    </Button>
                  </div>
                </article>
              </li>
            ))}
          </ul>

          {notifications.hasNextPage && (
            <div className={loadMoreWrapperClass}>
              <Button
                type="button"
                variant="secondary"
                onClick={() => void notifications.fetchNextPage()}
                disabled={notifications.isFetchingNextPage}
              >
                {notifications.isFetchingNextPage
                  ? 'Loading more...'
                  : 'Load more'}
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function describeNotification(notification: Notification) {
  if (notification.kind === 'reply') return 'replied to your lounge post';
  if (notification.kind === 'mention') return 'mentioned you';
  if (notification.kind === 'topic_subscription') {
    return 'posted in a topic you follow';
  }
  if (notification.kind === 'lounge_post_subscription') {
    return 'replied in a lounge post you follow';
  }
  if (notification.kind === 'followed_user_post') return 'created new content';

  return 'New notification';
}

function excerptFor(notification: Notification) {
  const excerpt = notification.metadata.excerpt;

  return typeof excerpt === 'string' && excerpt.length > 0 ? excerpt : null;
}
