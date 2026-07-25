import type { Notification } from '@forum/shared';
import { Link, useNavigate } from '@tanstack/react-router';
import { useInfiniteNotifications } from '../../hooks/queries/notifications/useInfiniteNotifications';
import { useMarkNotificationRead } from '../../hooks/queries/notifications/useMarkNotificationRead';
import { AuthenticatedOnly } from '../../ui/auth/AuthenticatedOnly';
import { useAuthAccess } from '../../ui/auth/useAuthAccess';
import { Button } from '../../ui/primitives/button/Button';
import { EmptyState } from '../../ui/feedback/EmptyState';
import { ErrorState } from '../../ui/feedback/ErrorState';
import {
  describeNotification,
  excerptFor,
} from '../../utils/notifications/notificationBell';
import { buildNotificationTarget } from '../../utils/notifications/buildNotificationTarget';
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
  const { isAuthenticated } = useAuthAccess();
  const notifications = useInfiniteNotifications(isAuthenticated);
  const markRead = useMarkNotificationRead();
  const error = notifications.error ?? markRead.error;
  const hasNotifications = notifications.notifications.length > 0;
  const showErrorState = Boolean(error);
  const showLoadingState = !showErrorState && notifications.isLoading;
  const showEmptyState =
    !showErrorState && !notifications.isLoading && !hasNotifications;
  const showNotificationsList = !showErrorState && hasNotifications;
  const showLoadMoreButton = notifications.hasNextPage;
  const loadMoreDisabled = notifications.isFetchingNextPage;
  const loadMoreLabel = notifications.isFetchingNextPage
    ? 'Loading more...'
    : 'Load more';

  async function openNotification(notification: Notification) {
    if (notification.read_at === null) {
      await markRead.mutateAsync(notification.id);
    }

    await navigateForNotification(notification);
  }

  async function navigateForNotification(notification: Notification) {
    const target = buildNotificationTarget(notification);

    if (target) {
      await navigate(target);
    }
  }

  function handleLoadMore() {
    void notifications.fetchNextPage();
  }

  return (
    <div className={pageClass}>
      <h1 className={titleClass}>Notifications</h1>
      <p className={subtitleClass}>Review your latest forum updates.</p>

      {showErrorState && <ErrorState error={error} />}

      {showLoadingState && (
        <p className={loadingClass}>Loading notifications...</p>
      )}

      {showEmptyState && (
        <div className={listClass}>
          <EmptyState title="No notifications yet." />
        </div>
      )}

      {showNotificationsList && (
        <>
          <ul className={listClass}>
            {notifications.notifications.map((notification) => {
              const isUnread = notification.read_at === null;
              const itemClassName = notificationItemClass(isUnread);
              const actorParams = { username: notification.actor.username };
              const notificationTitle = describeNotification(notification);
              const notificationExcerpt = excerptFor(notification);
              const statusLabel = isUnread ? 'Unread' : 'Read';

              function handleOpenNotification() {
                void openNotification(notification);
              }

              return (
                <li key={notification.id}>
                  <article className={itemClassName}>
                    <Link
                      to="/users/$username"
                      params={actorParams}
                      className={actorLinkClass}
                    >
                      {notification.actor.username}
                    </Link>
                    <div className={itemTitleClass}>{notificationTitle}</div>
                    {notificationExcerpt && (
                      <div className={itemBodyClass}>{notificationExcerpt}</div>
                    )}
                    <div className={itemFooterClass}>
                      <span className={itemMetaClass}>{statusLabel}</span>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={handleOpenNotification}
                        disabled={markRead.isPending}
                      >
                        Open
                      </Button>
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>

          {showLoadMoreButton && (
            <div className={loadMoreWrapperClass}>
              <Button
                type="button"
                variant="secondary"
                onClick={handleLoadMore}
                disabled={loadMoreDisabled}
              >
                {loadMoreLabel}
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
