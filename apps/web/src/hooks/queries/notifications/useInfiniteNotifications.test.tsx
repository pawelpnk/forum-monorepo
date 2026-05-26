import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Notification, NotificationsResponse } from '@forum/shared';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { useInfiniteNotifications } from './useInfiniteNotifications';

vi.mock('@forum/shared', () => ({
  getNotifications: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

import { getNotifications } from '@forum/shared';

const notification: Notification = {
  id: 3,
  kind: 'mention',
  read_at: null,
  created_at: '2026-05-03T10:00:00.000Z',
  metadata: {
    topic_id: 7,
    post_id: 9,
    actor_username: 'alice',
  },
  notifiable_type: 'Post',
  notifiable_id: 9,
  actor: {
    id: 2,
    username: 'alice',
  },
};

function notificationsResponse(
  notifications: Notification[],
  hasMore = false,
): NotificationsResponse {
  return {
    notifications,
    pagination: {
      next_cursor: notifications.at(-1)?.id ?? null,
      has_more: hasMore,
    },
  };
}

describe('useInfiniteNotifications', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('loads notifications and flattens pages', async () => {
    const queryClient = createTestQueryClient();

    vi.mocked(getNotifications).mockResolvedValue(
      notificationsResponse([notification]),
    );

    const { result } = renderHook(() => useInfiniteNotifications(true), {
      wrapper: createTestWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(getNotifications).toHaveBeenCalledWith({}, null, 20);
    expect(result.current.notifications).toEqual([notification]);
  });

  it('uses next cursor for the next page', async () => {
    const queryClient = createTestQueryClient();
    const olderNotification = { ...notification, id: 2 };

    vi.mocked(getNotifications)
      .mockResolvedValueOnce(notificationsResponse([notification], true))
      .mockResolvedValueOnce(notificationsResponse([olderNotification]));

    const { result } = renderHook(() => useInfiniteNotifications(true), {
      wrapper: createTestWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.hasNextPage).toBe(true);
    });

    await result.current.fetchNextPage();

    expect(getNotifications).toHaveBeenLastCalledWith({}, notification.id, 20);
    await waitFor(() => {
      expect(result.current.notifications).toEqual([
        notification,
        olderNotification,
      ]);
    });
  });

  it('does not fetch when disabled', () => {
    const queryClient = createTestQueryClient();

    const { result } = renderHook(() => useInfiniteNotifications(false), {
      wrapper: createTestWrapper(queryClient),
    });

    expect(result.current.fetchStatus).toBe('idle');
    expect(getNotifications).not.toHaveBeenCalled();
  });
});
