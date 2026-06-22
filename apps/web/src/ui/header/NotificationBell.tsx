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
import { useAuth } from '../auth/useAuth';
import { BellIcon } from '../icons';
import { Button } from '../primitives/button/Button';
import { ErrorState } from '../feedback/ErrorState';

const notificationPreviewLimit = 5;

const wrapperClass = 'relative';

const bellButtonClass = `relative inline-flex h-9 w-9 items-center justify-center rounded-md border border-zinc-300 bg-white text-zinc-800
  transition hover:bg-zinc-50 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800`;

const badgeClass =
  'absolute -right-1 -top-1 inline-flex min-w-5 justify-center rounded-full bg-rose-600 px-1.5 py-0.5 text-[11px] font-semibold leading-none text-white';

const panelClass = `fixed left-2 right-2 top-[4.5rem] z-50 w-auto max-w-[calc(100vw-1rem)] rounded-2xl border border-zinc-200 
  bg-white p-4 shadow-xl dark:border-zinc-800 dark:bg-zinc-950 sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-3 sm:w-96 
  sm:max-w-[calc(100vw-2rem)]`;

const panelHeaderClass = 'flex items-center justify-between gap-3';

const panelTitleClass = 'text-sm font-semibold text-zinc-950 dark:text-zinc-50';

const listClass = 'mt-4 space-y-2';

const emptyClass =
  'mt-4 rounded-xl border border-dashed border-zinc-200 p-4 text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400';

const itemBaseClass = 'w-full rounded-xl border p-3 text-left transition';

const unreadItemClass =
  'border-zinc-300 bg-zinc-50 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:bg-zinc-800';

const readItemClass =
  'border-zinc-200 bg-white hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:bg-zinc-900';

const itemTextClass = 'min-w-0';

const itemTitleClass =
  'break-words text-sm font-medium text-zinc-900 dark:text-zinc-100';

const itemBodyClass =
  'mt-1 break-words text-sm text-zinc-600 dark:text-zinc-400';

const itemMetaClass = 'mt-2 text-xs text-zinc-500 dark:text-zinc-500';

const itemHeaderClass = 'flex items-start justify-between gap-3';

const actorLinkClass =
  'break-all text-sm font-medium text-sky-700 transition hover:text-sky-800 dark:text-sky-300 dark:hover:text-sky-200';

const openButtonClass = 'shrink-0 text-left';

const footerActionsClass = 'mt-3 flex items-center justify-between gap-3';

const viewAllLinkClass =
  'text-sm font-medium text-sky-700 transition hover:text-sky-800 dark:text-sky-300 dark:hover:text-sky-200';

export function NotificationBell() {
  const navigate = useNavigate();
  const { status } = useAuth();
  const isAuthenticated = status === 'authenticated';
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const notifications = useNotifications(
    isAuthenticated,
    notificationPreviewLimit,
  );
  const unreadCount = useNotificationUnreadCount(isAuthenticated);
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();

  const items = (notifications.data?.notifications ?? [])
    .filter((notification) => !isChatNotification(notification))
    .slice(0, notificationPreviewLimit);
  const unreadTotal =
    unreadCount.data?.unread_count ??
    items.filter((notification) => notification.read_at === null).length;
  const hasUnread = unreadTotal > 0;
  const error =
    notifications.error ??
    unreadCount.error ??
    markRead.error ??
    markAllRead.error;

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

      setOpen(false);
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

      setOpen(false);
      return;
    }

    if (targetType === 'lounge_reply' && typeof loungeReplyId === 'number') {
      await navigate({
        to: '/lounge',
        hash: `lounge-reply-${loungeReplyId}`,
      });

      setOpen(false);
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

    setOpen(false);
  }

  return (
    <div ref={wrapperRef} className={wrapperClass}>
      <button
        type="button"
        className={bellButtonClass}
        aria-label={
          hasUnread ? `Notifications, ${unreadTotal} unread` : 'Notifications'
        }
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        <BellIcon />
        {hasUnread && <span className={badgeClass}>{unreadTotal}</span>}
      </button>

      {open && (
        <div className={panelClass}>
          <div className={panelHeaderClass}>
            <h2 className={panelTitleClass}>Notifications</h2>

            {hasUnread && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => markAllRead.mutate()}
                disabled={markAllRead.isPending}
              >
                {markAllRead.isPending ? 'Marking...' : 'Mark all as read'}
              </Button>
            )}
          </div>

          {error && <ErrorState error={error} />}

          {!error && notifications.isLoading && (
            <div className={emptyClass}>Loading notifications...</div>
          )}

          {!error && !notifications.isLoading && items.length === 0 && (
            <div className={emptyClass}>No notifications yet.</div>
          )}

          {!error && !notifications.isLoading && items.length > 0 && (
            <ul className={listClass}>
              {items.map((notification) => (
                <li key={notification.id}>
                  <div
                    className={`${itemBaseClass} ${
                      notification.read_at === null
                        ? unreadItemClass
                        : readItemClass
                    }`}
                  >
                    <div className={itemHeaderClass}>
                      <div className={itemTextClass}>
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
                      </div>
                      <Button
                        variant="secondary"
                        size="sm"
                        className={openButtonClass}
                        onClick={() =>
                          void handleNotificationClick(notification)
                        }
                        disabled={markRead.isPending}
                      >
                        Open
                      </Button>
                    </div>
                    {excerptFor(notification) && (
                      <div className={itemBodyClass}>
                        {excerptFor(notification)}
                      </div>
                    )}
                    <div className={itemMetaClass}>
                      {notification.read_at === null ? 'Unread' : 'Read'}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className={footerActionsClass}>
            <Link
              to="/notifications"
              className={viewAllLinkClass}
              onClick={() => setOpen(false)}
            >
              View all notifications
            </Link>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setOpen(false)}
            >
              Close
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
