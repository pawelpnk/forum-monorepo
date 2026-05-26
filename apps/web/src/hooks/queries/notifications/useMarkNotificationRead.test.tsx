import React from 'react';
import { act, renderHook, waitFor } from '@testing-library/react';
import {
  type InfiniteData,
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type {
  ApiError,
  Notification,
  NotificationsResponse,
} from '@forum/shared';
import { useMarkNotificationRead } from './useMarkNotificationRead';

vi.mock('@forum/shared', async () => {
  const actual =
    await vi.importActual<typeof import('@forum/shared')>('@forum/shared');

  return {
    ...actual,
    markNotificationRead: vi.fn(),
  };
});

vi.mock('../../../app/api', () => ({
  api: {},
}));

import { markNotificationRead } from '@forum/shared';

function buildNotification(
  overrides: Partial<Notification> = {},
): Notification {
  return {
    id: 1,
    kind: 'mention',
    read_at: null,
    created_at: '2026-05-03T10:00:00.000Z',
    metadata: {
      topic_id: 7,
      post_id: 9,
      excerpt: 'Hello there',
      actor_username: 'alice',
    },
    notifiable_type: 'Post',
    notifiable_id: 9,
    actor: {
      id: 2,
      username: 'alice',
    },
    ...overrides,
  };
}

describe('useMarkNotificationRead', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('marks a notification as read and updates query cache state', async () => {
    const queryClient = new QueryClient({
      defaultOptions: {
        mutations: { retry: false },
      },
    });
    const unreadNotification = buildNotification();
    const unreadNotificationsResponse: NotificationsResponse = {
      notifications: [unreadNotification],
      pagination: {
        next_cursor: unreadNotification.id,
        has_more: false,
      },
    };
    const infiniteNotificationsResponse: InfiniteData<NotificationsResponse> = {
      pages: [unreadNotificationsResponse],
      pageParams: [null],
    };

    queryClient.setQueryData(['notificationUnreadCount'], { unread_count: 1 });
    queryClient.setQueryData(
      ['notifications', 10],
      unreadNotificationsResponse,
    );
    queryClient.setQueryData(
      ['notificationsInfinite'],
      infiniteNotificationsResponse,
    );

    vi.mocked(markNotificationRead).mockResolvedValue({
      notification: {
        ...unreadNotification,
        read_at: '2026-05-03T10:02:00.000Z',
      },
      unread_count: 0,
    });

    const wrapper = ({ children }: React.PropsWithChildren) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );

    const { result } = renderHook(() => useMarkNotificationRead(), {
      wrapper,
    });

    await act(async () => {
      await result.current.mutateAsync(1);
    });

    expect(markNotificationRead).toHaveBeenCalledWith({}, 1);
    expect(queryClient.getQueryData(['notificationUnreadCount'])).toEqual({
      unread_count: 0,
    });
    expect(queryClient.getQueryData(['notifications', 10])).toEqual({
      notifications: [
        {
          ...unreadNotification,
          read_at: '2026-05-03T10:02:00.000Z',
        },
      ],
      pagination: unreadNotificationsResponse.pagination,
    });
    expect(
      queryClient.getQueryData<InfiniteData<NotificationsResponse>>([
        'notificationsInfinite',
      ]),
    ).toEqual({
      pages: [
        {
          notifications: [
            {
              ...unreadNotification,
              read_at: '2026-05-03T10:02:00.000Z',
            },
          ],
          pagination: unreadNotificationsResponse.pagination,
        },
      ],
      pageParams: [null],
    });
  });

  it('exposes ApiError from markNotificationRead failure', async () => {
    const queryClient = new QueryClient({
      defaultOptions: {
        mutations: { retry: false },
      },
    });
    const error: ApiError = {
      error: {
        code: 'forbidden',
        message: 'Forbidden',
        details: {},
      },
    };

    vi.mocked(markNotificationRead).mockRejectedValue(error);

    const wrapper = ({ children }: React.PropsWithChildren) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );

    const { result } = renderHook(() => useMarkNotificationRead(), {
      wrapper,
    });

    await act(async () => {
      await expect(result.current.mutateAsync(1)).rejects.toEqual(error);
    });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error).toEqual(error);
  });
});
