import type { Notification, NotificationStreamEvent } from '@forum/shared';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createNotificationStreamParser,
  notificationStreamUrl,
} from './notificationStream';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('notificationStreamUrl', () => {
  it('includes the notifications stream path', () => {
    vi.spyOn(Date, 'now').mockReturnValue(123);

    expect(notificationStreamUrl()).toContain('/api/notifications/stream');
  });

  it('adds a cache-busting t param', () => {
    vi.spyOn(Date, 'now').mockReturnValue(456);

    expect(notificationStreamUrl()).toBe('/api/notifications/stream?t=456');
  });
});

describe('createNotificationStreamParser', () => {
  it('parses a valid notification.created SSE payload', () => {
    const onEvent = vi.fn<(event: NotificationStreamEvent) => void>();
    const parser = createNotificationStreamParser(onEvent);
    const notification = buildNotification();

    parser.push(
      sseMessage('notification.created', {
        type: 'notification.created',
        notification,
        unread_count: 3,
      }),
    );

    expect(onEvent).toHaveBeenCalledWith({
      type: 'notification.created',
      notification,
      unread_count: 3,
    });
  });

  it('ignores invalid JSON', () => {
    const onEvent = vi.fn<(event: NotificationStreamEvent) => void>();
    const parser = createNotificationStreamParser(onEvent);

    parser.push(
      ['event: notification.created', 'data: {nope', '', ''].join('\n'),
    );

    expect(onEvent).not.toHaveBeenCalled();
  });

  it('ignores wrong event names', () => {
    const onEvent = vi.fn<(event: NotificationStreamEvent) => void>();
    const parser = createNotificationStreamParser(onEvent);

    parser.push(
      sseMessage('message', {
        type: 'notification.created',
        notification: buildNotification(),
        unread_count: 1,
      }),
    );

    expect(onEvent).not.toHaveBeenCalled();
  });

  it('ignores wrong payload types', () => {
    const onEvent = vi.fn<(event: NotificationStreamEvent) => void>();
    const parser = createNotificationStreamParser(onEvent);

    parser.push(
      sseMessage('notification.created', {
        type: 'notification.updated',
        notification: buildNotification(),
        unread_count: 1,
      }),
    );

    expect(onEvent).not.toHaveBeenCalled();
  });

  it('ignores payloads missing notification data', () => {
    const onEvent = vi.fn<(event: NotificationStreamEvent) => void>();
    const parser = createNotificationStreamParser(onEvent);

    parser.push(
      sseMessage('notification.created', {
        type: 'notification.created',
        unread_count: 1,
      }),
    );

    expect(onEvent).not.toHaveBeenCalled();
  });

  it('ignores payloads with non-number unread counts', () => {
    const onEvent = vi.fn<(event: NotificationStreamEvent) => void>();
    const parser = createNotificationStreamParser(onEvent);

    parser.push(
      sseMessage('notification.created', {
        type: 'notification.created',
        notification: buildNotification(),
        unread_count: '1',
      }),
    );

    expect(onEvent).not.toHaveBeenCalled();
  });

  it('joins multi-line data payloads', () => {
    const onEvent = vi.fn<(event: NotificationStreamEvent) => void>();
    const parser = createNotificationStreamParser(onEvent);
    const notification = buildNotification();
    const payloadPrefix = '{"type":"notification.created",';
    const payloadSuffix = `"notification":${JSON.stringify(
      notification,
    )},"unread_count":1}`;

    parser.push(
      [
        'event: notification.created',
        `data: ${payloadPrefix}`,
        `data: ${payloadSuffix}`,
        '',
        '',
      ].join('\n'),
    );

    expect(onEvent).toHaveBeenCalledWith({
      type: 'notification.created',
      notification,
      unread_count: 1,
    });
  });

  it('ignores comment lines', () => {
    const onEvent = vi.fn<(event: NotificationStreamEvent) => void>();
    const parser = createNotificationStreamParser(onEvent);
    const notification = buildNotification();

    parser.push(
      [
        ': keepalive',
        'event: notification.created',
        `data: ${JSON.stringify({
          type: 'notification.created',
          notification,
          unread_count: 1,
        })}`,
        '',
        '',
      ].join('\n'),
    );

    expect(onEvent).toHaveBeenCalledWith({
      type: 'notification.created',
      notification,
      unread_count: 1,
    });
  });
});

function sseMessage(eventName: string, payload: unknown) {
  return [
    `event: ${eventName}`,
    `data: ${JSON.stringify(payload)}`,
    '',
    '',
  ].join('\n');
}

function buildNotification(): Notification {
  return {
    id: 4,
    kind: 'mention',
    read_at: null,
    created_at: '2026-05-03T10:00:00.000Z',
    metadata: {
      topic_id: 7,
      post_id: 8,
      excerpt: 'Hi there',
      actor_username: 'alice',
    },
    notifiable_type: 'Post',
    notifiable_id: 8,
    actor: {
      id: 2,
      username: 'alice',
    },
  };
}
