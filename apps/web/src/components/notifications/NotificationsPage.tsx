import type { Notification } from '@forum/shared';
import { Link, useNavigate } from '@tanstack/react-router';
import { useInfiniteNotifications } from '../../hooks/queries/notifications/useInfiniteNotifications';
import { useMarkNotificationRead } from '../../hooks/queries/notifications/useMarkNotificationRead';
import { AuthenticatedOnly } from '../../ui/auth/AuthenticatedOnly';
import { useAuth } from '../../ui/auth/useAuth';
import { Button } from '../../ui/primitives/button/Button';
import { EmptyState } from '../../ui/feedback/EmptyState';
import { ErrorState } from '../../ui/feedback/ErrorState';
import {
  describeNotification,
  excerptFor,
} from '../../utils/notifications/notificationBell';
import {
  pageClass,
  titleClass,
  subtitleClass,
  listClass,
  actorLinkClass,
  itemTitleClass,
  itemBodyClass,
  itemFooterClass,
  itemMetaClass,
  loadMoreWrapperClass,
  loadingClass,
  notificationItemClass,
} from '../../styles/notifications/NotificationsPage';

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
                  className={notificationItemClass(
                    notification.read_at === null,
                  )}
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
