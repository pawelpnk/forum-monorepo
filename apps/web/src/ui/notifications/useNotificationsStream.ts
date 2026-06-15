import { useEffect } from 'react';
import type {
  Notification,
  NotificationStreamEvent,
  NotificationsResponse,
} from '@forum/shared';
import { type InfiniteData, useQueryClient } from '@tanstack/react-query';
import { getAccessToken } from '../../app/auth/authSession';
import { useAuth } from '../auth/useAuth';

const notificationStreamPath = '/api/notifications/stream';
const notificationStreamEventName = 'notification.created';
const reconnectDelaysMs = [3000, 5000, 10000] as const;

let activeStreamOwner: symbol | null = null;

export function useNotificationsStream() {
  const queryClient = useQueryClient();
  const { status } = useAuth();
  const isAuthenticated = status === 'authenticated';
  const accessToken = getAccessToken();

  useEffect(() => {
    if (!isAuthenticated || !accessToken) return undefined;
    if (activeStreamOwner) return undefined;

    const streamOwner = Symbol('notifications-stream');
    activeStreamOwner = streamOwner;
    let closed = false;
    let retryAttempt = 0;
    let retryTimer: ReturnType<typeof window.setTimeout> | null = null;
    let abortController: AbortController | null = null;

    function clearRetryTimer() {
      if (!retryTimer) return;

      window.clearTimeout(retryTimer);
      retryTimer = null;
    }

    function scheduleReconnect() {
      if (closed || retryTimer) return;

      const delay = reconnectDelayMs(retryAttempt);
      retryAttempt += 1;
      retryTimer = window.setTimeout(() => {
        retryTimer = null;
        void connect();
      }, delay);
    }

    async function connect() {
      if (closed || abortController) return;

      abortController = new AbortController();

      try {
        const response = await fetch(notificationStreamUrl(), {
          cache: 'no-store',
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
          signal: abortController.signal,
        });

        if (closed) return;
        if (response.status === 401) return;
        if (!response.ok || !response.body) {
          scheduleReconnect();
          return;
        }

        retryAttempt = 0;

        await readNotificationStream({
          stream: response.body,
          signal: abortController.signal,
          onEvent: (event) => {
            handleNotificationStreamEvent(event, queryClient);
          },
        });

        if (!closed) scheduleReconnect();
      } catch (error) {
        if (closed || isAbortError(error)) return;

        scheduleReconnect();
      } finally {
        abortController = null;
      }
    }

    void connect();

    return () => {
      closed = true;
      clearRetryTimer();
      abortController?.abort();
      abortController = null;

      if (activeStreamOwner === streamOwner) {
        activeStreamOwner = null;
      }
    };
  }, [accessToken, isAuthenticated, queryClient]);
}

function reconnectDelayMs(attempt: number) {
  return reconnectDelaysMs[Math.min(attempt, reconnectDelaysMs.length - 1)];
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
