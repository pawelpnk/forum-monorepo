import { useEffect } from 'react';
import type {
  Notification,
  NotificationStreamEvent,
  NotificationsResponse,
} from '@forum/shared';
import { type InfiniteData, useQueryClient } from '@tanstack/react-query';
import { refreshAuthSession } from '../../app/api';
import { getAccessToken } from '../../app/auth/authSession';
import { useAuth } from '../auth/useAuth';

const notificationStreamPath = '/api/notifications/stream';
const notificationStreamEventName = 'notification.created';
const normalReconnectDelayMs = 750;
const initialErrorReconnectDelayMs = 1000;
const maxErrorReconnectDelayMs = 30_000;

let activeStreamOwner: symbol | null = null;

export function useNotificationsStream() {
  const queryClient = useQueryClient();
  const { status } = useAuth();
  const isAuthenticated = status === 'authenticated';

  useEffect(() => {
    if (!isAuthenticated || !getAccessToken()) return undefined;
    if (activeStreamOwner) return undefined;

    const streamOwner = Symbol('notifications-stream');
    activeStreamOwner = streamOwner;
    let closed = false;
    let retryAttempt = 0;
    let retryTimer: ReturnType<typeof window.setTimeout> | null = null;
    let abortController: AbortController | null = null;
    let handlingUnauthorizedStream = false;
    let unauthorizedRefreshAttempted = false;

    function pageIsHidden() {
      return document.visibilityState === 'hidden';
    }

    function clearRetryTimer() {
      if (!retryTimer) return;

      window.clearTimeout(retryTimer);
      retryTimer = null;
    }

    function closeActiveStream() {
      const currentAbortController = abortController;
      abortController = null;
      currentAbortController?.abort();
    }

    function scheduleReconnect(reason: 'normal-close' | 'error') {
      if (closed || retryTimer || pageIsHidden()) return;

      const delay =
        reason === 'normal-close'
          ? normalReconnectDelayMs
          : errorReconnectDelayMs(retryAttempt);

      if (reason === 'error') {
        retryAttempt += 1;
      }

      retryTimer = window.setTimeout(() => {
        retryTimer = null;
        void connect();
      }, delay);
    }

    function reconnectFresh() {
      if (closed || pageIsHidden()) return;

      retryAttempt = 0;
      clearRetryTimer();
      closeActiveStream();
      void connect();
    }

    async function handleUnauthorizedStream() {
      if (closed || handlingUnauthorizedStream) return;

      clearRetryTimer();
      closeActiveStream();

      if (unauthorizedRefreshAttempted) return;

      unauthorizedRefreshAttempted = true;
      handlingUnauthorizedStream = true;

      try {
        await refreshAuthSession();
      } catch {
        return;
      } finally {
        handlingUnauthorizedStream = false;
      }

      if (closed || pageIsHidden()) return;
      if (!getAccessToken()) return;

      retryAttempt = 0;
      void connect();
    }

    function handleVisibilityChange() {
      if (pageIsHidden()) {
        clearRetryTimer();
        closeActiveStream();
        return;
      }

      reconnectFresh();
    }

    function handlePageHidden() {
      clearRetryTimer();
      closeActiveStream();
    }

    async function connect() {
      if (
        closed ||
        abortController ||
        handlingUnauthorizedStream ||
        pageIsHidden()
      ) {
        return;
      }

      const currentAccessToken = getAccessToken();
      if (!currentAccessToken) return;

      const currentAbortController = new AbortController();
      abortController = currentAbortController;

      try {
        const response = await fetch(notificationStreamUrl(), {
          cache: 'no-store',
          headers: {
            Authorization: `Bearer ${currentAccessToken}`,
          },
          signal: currentAbortController.signal,
        });

        if (closed || currentAbortController.signal.aborted) return;
        if (response.status === 401) {
          void handleUnauthorizedStream();
          return;
        }
        if (!response.ok || !response.body) {
          scheduleReconnect('error');
          return;
        }

        retryAttempt = 0;
        unauthorizedRefreshAttempted = false;

        await readNotificationStream({
          stream: response.body,
          signal: currentAbortController.signal,
          onEvent: (event) => {
            handleNotificationStreamEvent(event, queryClient);
          },
        });

        if (!closed && !currentAbortController.signal.aborted) {
          scheduleReconnect('normal-close');
        }
      } catch (error) {
        if (
          closed ||
          currentAbortController.signal.aborted ||
          isAbortError(error)
        ) {
          return;
        }

        scheduleReconnect('error');
      } finally {
        if (abortController === currentAbortController) {
          abortController = null;
        }
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handlePageHidden);
    window.addEventListener('beforeunload', handlePageHidden);
    void connect();

    return () => {
      closed = true;
      clearRetryTimer();
      closeActiveStream();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handlePageHidden);
      window.removeEventListener('beforeunload', handlePageHidden);

      if (activeStreamOwner === streamOwner) {
        activeStreamOwner = null;
      }
    };
  }, [isAuthenticated, queryClient]);
}

function errorReconnectDelayMs(attempt: number) {
  return Math.min(
    initialErrorReconnectDelayMs * 2 ** attempt,
    maxErrorReconnectDelayMs,
  );
}

function notificationStreamUrl() {
  const params = new URLSearchParams({
    t: Date.now().toString(),
  });

  return `${notificationStreamPath}?${params.toString()}`;
}

function handleNotificationStreamEvent(
  event: NotificationStreamEvent,
  queryClient: ReturnType<typeof useQueryClient>,
) {
  if (isAdminReportNotification(event.notification)) {
    queryClient.invalidateQueries({ queryKey: ['admin', 'reports'] });
    return;
  }

  if (isChatNotification(event.notification)) return;

  updateRegularNotificationCaches({
    queryClient,
    notification: event.notification,
    unreadCount: event.unread_count,
  });
}

async function readNotificationStream({
  stream,
  signal,
  onEvent,
}: {
  stream: ReadableStream<Uint8Array>;
  signal: AbortSignal;
  onEvent: (event: NotificationStreamEvent) => void;
}) {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  const parser = createNotificationStreamParser(onEvent);
  const cancelReader = () => {
    void reader.cancel();
  };

  signal.addEventListener('abort', cancelReader, { once: true });

  try {
    while (!signal.aborted) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      parser.push(chunk);
    }

    parser.push(decoder.decode());
  } finally {
    signal.removeEventListener('abort', cancelReader);
    reader.releaseLock();
  }
}

function createNotificationStreamParser(
  onEvent: (event: NotificationStreamEvent) => void,
) {
  let buffer = '';
  let eventName = 'message';
  let dataLines: string[] = [];

  function dispatch() {
    if (dataLines.length === 0) return;

    const event = notificationStreamEventFromSsePayload({
      eventName,
      data: dataLines.join('\n'),
    });

    if (event) onEvent(event);

    eventName = 'message';
    dataLines = [];
  }

  function processLine(line: string) {
    if (line === '') {
      dispatch();
      return;
    }

    if (line.startsWith(':')) return;

    const separatorIndex = line.indexOf(':');
    const field = separatorIndex === -1 ? line : line.slice(0, separatorIndex);
    const rawValue =
      separatorIndex === -1 ? '' : line.slice(separatorIndex + 1);
    const value = rawValue.startsWith(' ') ? rawValue.slice(1) : rawValue;

    if (field === 'event') {
      eventName = value;
      return;
    }

    if (field === 'data') {
      dataLines.push(value);
    }
  }

  return {
    push(chunk: string) {
      buffer += chunk;

      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() ?? '';
      lines.forEach(processLine);
    },
  };
}

function notificationStreamEventFromSsePayload({
  eventName,
  data,
}: {
  eventName: string;
  data: string;
}): NotificationStreamEvent | null {
  if (eventName !== notificationStreamEventName) return null;

  let parsed: unknown;

  try {
    parsed = JSON.parse(data) as unknown;
  } catch {
    return null;
  }

  if (!isRecord(parsed)) return null;
  if (parsed.type !== notificationStreamEventName) return null;
  if (!isRecord(parsed.notification)) return null;
  if (typeof parsed.unread_count !== 'number') return null;

  return {
    type: notificationStreamEventName,
    notification: parsed.notification as Notification,
    unread_count: parsed.unread_count,
  };
}

function isAbortError(error: unknown) {
  return error instanceof DOMException && error.name === 'AbortError';
}

function updateRegularNotificationCaches({
  queryClient,
  notification,
  unreadCount,
}: {
  queryClient: ReturnType<typeof useQueryClient>;
  notification: Notification;
  unreadCount: number;
}) {
  queryClient.setQueryData(['notificationUnreadCount'], {
    unread_count: unreadCount,
  });
  queryClient.setQueriesData<NotificationsResponse>(
    { queryKey: ['notifications'] },
    (current) => mergeNotificationIntoResponse(current, notification),
  );
  queryClient.setQueryData<InfiniteData<NotificationsResponse>>(
    ['notificationsInfinite'],
    (current) => mergeNotificationIntoInfiniteData(current, notification),
  );
}

function mergeNotificationIntoResponse(
  current: NotificationsResponse | undefined,
  notification: Notification,
): NotificationsResponse {
  if (!current) {
    return {
      notifications: [notification],
      pagination: {
        next_cursor: notification.id,
        has_more: false,
      },
    };
  }

  return {
    ...current,
    notifications: mergeNotification(current.notifications, notification),
  };
}

function mergeNotificationIntoInfiniteData(
  current: InfiniteData<NotificationsResponse> | undefined,
  notification: Notification,
) {
  if (!current?.pages.length) return current;

  const [firstPage, ...restPages] = current.pages;

  return {
    ...current,
    pages: [
      {
        ...firstPage,
        notifications: mergeNotification(firstPage.notifications, notification),
      },
      ...restPages,
    ],
  };
}

function mergeNotification(
  notifications: Notification[],
  notification: Notification,
) {
  const notificationsById = new Map<number, Notification>();

  notifications.forEach((currentNotification) => {
    notificationsById.set(currentNotification.id, currentNotification);
  });
  notificationsById.set(notification.id, notification);

  return [...notificationsById.values()].sort(compareNotificationsNewestFirst);
}

function compareNotificationsNewestFirst(
  first: Notification,
  second: Notification,
) {
  const createdAtDifference =
    new Date(second.created_at).getTime() -
    new Date(first.created_at).getTime();

  return createdAtDifference || second.id - first.id;
}

function isChatNotification(
  notification: NotificationStreamEvent['notification'],
) {
  const targetType = notification.metadata.target_type;

  return notification.kind === 'message' || targetType === 'conversation';
}

function isAdminReportNotification(
  notification: NotificationStreamEvent['notification'],
) {
  const targetType = notification.metadata.target_type;

  return (
    notification.kind === 'content_report' || targetType === 'admin_report'
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}
