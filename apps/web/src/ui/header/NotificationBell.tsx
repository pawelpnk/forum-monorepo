import { useEffect, useRef, useState } from 'react';
import type { Notification } from '@forum/shared';
import { Link, useNavigate } from '@tanstack/react-router';
import { useNotifications } from '../../hooks/queries/notifications/useNotifications';
import { useNotificationUnreadCount } from '../../hooks/queries/notifications/useNotificationUnreadCount';
import { useMarkNotificationRead } from '../../hooks/queries/notifications/useMarkNotificationRead';
import { useMarkAllNotificationsRead } from '../../hooks/queries/notifications/useMarkAllNotificationsRead';
import {
  describeNotification,
  excerptFor,
  isChatNotification,
} from '../../utils/notifications/notificationBell';
import { notificationNavigationTargetFor } from '../../utils/notifications/notificationNavigation';
import { useAuthAccess } from '../auth/useAuthAccess';
import { BellIcon } from '../icons';
import { Button } from '../primitives/button/Button';
import { ErrorState } from '../feedback/ErrorState';
import { joinClasses } from '../../helpers/joinClasses';
import {
  wrapperClass,
  bellButtonClass,
  badgeClass,
  panelClass,
  panelHeaderClass,
  panelTitleClass,
  listClass,
  emptyClass,
  itemBaseClass,
  unreadItemClass,
  readItemClass,
  itemTextClass,
  itemTitleClass,
  itemBodyClass,
  itemMetaClass,
  itemHeaderClass,
  actorLinkClass,
  openButtonClass,
  footerActionsClass,
  viewAllLinkClass,
} from '../../styles/ui/header/NotificationBell';

const NOTIFICATION_PREVIEW_LIMIT = 5;
const NOTIFICATIONS_LABEL = 'Notifications';
const UNREAD_LABEL = 'unread';
const MARKING_LABEL = 'Marking...';
const MARK_ALL_AS_READ_LABEL = 'Mark all as read';
const LOADING_NOTIFICATIONS_LABEL = 'Loading notifications...';
const NO_NOTIFICATIONS_LABEL = 'No notifications yet.';
const OPEN_LABEL = 'Open';
const UNREAD_STATUS_LABEL = 'Unread';
const READ_STATUS_LABEL = 'Read';
const VIEW_ALL_NOTIFICATIONS_LABEL = 'View all notifications';
const CLOSE_LABEL = 'Close';

export function NotificationBell() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthAccess();
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const notifications = useNotifications(
    isAuthenticated,
    NOTIFICATION_PREVIEW_LIMIT,
  );
  const unreadCount = useNotificationUnreadCount(isAuthenticated);
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();

  const items = (notifications.data?.notifications ?? [])
    .filter((notification) => !isChatNotification(notification))
    .slice(0, NOTIFICATION_PREVIEW_LIMIT);
  const unreadTotal =
    unreadCount.data?.unread_count ??
    items.filter((notification) => notification.read_at === null).length;
  const hasUnread = unreadTotal > 0;
  const error =
    notifications.error ??
    unreadCount.error ??
    markRead.error ??
    markAllRead.error;
  const bellAriaLabel = hasUnread
    ? `${NOTIFICATIONS_LABEL}, ${unreadTotal} ${UNREAD_LABEL}`
    : NOTIFICATIONS_LABEL;
  const markAllReadButtonLabel = markAllRead.isPending
    ? MARKING_LABEL
    : MARK_ALL_AS_READ_LABEL;
  const showLoadingNotifications = !error && notifications.isLoading;
  const showEmptyNotifications =
    !error && !notifications.isLoading && items.length === 0;
  const showNotificationItems =
    !error && !notifications.isLoading && items.length > 0;

  useEffect(() => {
    if (!open) return;

    function handleDocumentPointerDown(event: PointerEvent) {
      const wrapper = wrapperRef.current;

      if (!wrapper || wrapper.contains(event.target as Node)) return;

      setOpen(false);
    }

    document.addEventListener('pointerdown', handleDocumentPointerDown);

    return () => {
      document.removeEventListener('pointerdown', handleDocumentPointerDown);
    };
  }, [open]);

  async function handleNotificationClick(notification: Notification) {
    if (notification.read_at === null) {
      await markRead.mutateAsync(notification.id);
    }

    const navigationTarget = notificationNavigationTargetFor(notification);

    if (navigationTarget) {
      await navigate(navigationTarget);
    }

    setOpen(false);
  }

  function togglePanel() {
    setOpen((current) => !current);
  }

  function closePanel() {
    setOpen(false);
  }

  function markAllNotificationsRead() {
    markAllRead.mutate();
  }

  return (
    <div ref={wrapperRef} className={wrapperClass}>
      <button
        type="button"
        className={bellButtonClass}
        aria-label={bellAriaLabel}
        aria-expanded={open}
        onClick={togglePanel}
      >
        <BellIcon />
        {hasUnread && <span className={badgeClass}>{unreadTotal}</span>}
      </button>

      {open && (
        <div className={panelClass}>
          <div className={panelHeaderClass}>
            <h2 className={panelTitleClass}>{NOTIFICATIONS_LABEL}</h2>

            {hasUnread && (
              <Button
                variant="secondary"
                size="sm"
                onClick={markAllNotificationsRead}
                disabled={markAllRead.isPending}
              >
                {markAllReadButtonLabel}
              </Button>
            )}
          </div>

          {error && <ErrorState error={error} />}

          {showLoadingNotifications && (
            <div className={emptyClass}>{LOADING_NOTIFICATIONS_LABEL}</div>
          )}

          {showEmptyNotifications && (
            <div className={emptyClass}>{NO_NOTIFICATIONS_LABEL}</div>
          )}

          {showNotificationItems && (
            <ul className={listClass}>
              {items.map((notification) => {
                const isUnread = notification.read_at === null;
                const itemClasses = joinClasses(
                  itemBaseClass,
                  isUnread ? unreadItemClass : readItemClass,
                );
                const actorParams = {
                  username: notification.actor.username,
                };
                const notificationExcerpt = excerptFor(notification);
                const notificationStatusLabel = isUnread
                  ? UNREAD_STATUS_LABEL
                  : READ_STATUS_LABEL;

                function openNotification() {
                  void handleNotificationClick(notification);
                }

                return (
                  <li key={notification.id}>
                    <div className={itemClasses}>
                      <div className={itemHeaderClass}>
                        <div className={itemTextClass}>
                          <Link
                            to="/users/$username"
                            params={actorParams}
                            className={actorLinkClass}
                          >
                            {notification.actor.username}
                          </Link>
                          <div className={itemTitleClass}>
                            {describeNotification(notification)}
                          </div>
                        </div>
                        <Button
                          variant="secondary"
                          size="sm"
                          className={openButtonClass}
                          onClick={openNotification}
                          disabled={markRead.isPending}
                        >
                          {OPEN_LABEL}
                        </Button>
                      </div>
                      {notificationExcerpt && (
                        <div className={itemBodyClass}>
                          {notificationExcerpt}
                        </div>
                      )}
                      <div className={itemMetaClass}>
                        {notificationStatusLabel}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          <div className={footerActionsClass}>
            <Link
              to="/notifications"
              className={viewAllLinkClass}
              onClick={closePanel}
            >
              {VIEW_ALL_NOTIFICATIONS_LABEL}
            </Link>
            <Button variant="secondary" size="sm" onClick={closePanel}>
              {CLOSE_LABEL}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
