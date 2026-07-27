import type { Notification, NotificationStreamEvent } from '@forum/shared';

const NOTIFICATION_STREAM_PATH = '/api/notifications/stream';
const NOTIFICATION_STREAM_EVENT_NAME = 'notification.created';

export function notificationStreamUrl() {
  const params = new URLSearchParams({
    t: Date.now().toString(),
  });

  return `${NOTIFICATION_STREAM_PATH}?${params.toString()}`;
}

export async function readNotificationStream({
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

export function createNotificationStreamParser(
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
  if (eventName !== NOTIFICATION_STREAM_EVENT_NAME) return null;

  let parsed: unknown;

  try {
    parsed = JSON.parse(data) as unknown;
  } catch {
    return null;
  }

  if (!isRecord(parsed)) return null;
  if (parsed.type !== NOTIFICATION_STREAM_EVENT_NAME) return null;
  if (!isRecord(parsed.notification)) return null;
  if (typeof parsed.unread_count !== 'number') return null;

  return {
    type: NOTIFICATION_STREAM_EVENT_NAME,
    notification: parsed.notification as Notification,
    unread_count: parsed.unread_count,
  };
}

export function isAbortError(error: unknown) {
  return error instanceof DOMException && error.name === 'AbortError';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}
