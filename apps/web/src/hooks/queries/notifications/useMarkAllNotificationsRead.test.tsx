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
import { useMarkAllNotificationsRead } from './useMarkAllNotificationsRead';

vi.mock('@forum/shared', async () => {
  const actual =
    await vi.importActual<typeof import('@forum/shared')>('@forum/shared');

  return {
    ...actual,
    markAllNotificationsRead: vi.fn(),
  };
});

vi.mock('../../../app/api', () => ({
  api: {},
}));

import { markAllNotificationsRead } from '@forum/shared';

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

describe('useMarkAllNotificationsRead', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('marks all notifications as read and updates query cache state', async () => {
    const queryClient = new QueryClient({
      defaultOptions: {
        mutations: { retry: false },
      },
    });
    const firstNotification = buildNotification();
    const secondNotification = buildNotification({ id: 2 });
    const notificationsResponse: NotificationsResponse = {
      notifications: [firstNotification, secondNotification],
      pagination: {
        next_cursor: secondNotification.id,
        has_more: false,
      },
    };
    const infiniteNotificationsResponse: InfiniteData<NotificationsResponse> = {
      pages: [notificationsResponse],
      pageParams: [null],
    };

    queryClient.setQueryData(['notificationUnreadCount'], { unread_count: 2 });
    queryClient.setQueryData(['notifications', 10], notificationsResponse);
    queryClient.setQueryData(
      ['notificationsInfinite'],
      infiniteNotificationsResponse,
    );

    vi.mocked(markAllNotificationsRead).mockResolvedValue({
      unread_count: 0,
    });

    const wrapper = ({ children }: React.PropsWithChildren) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );

    const { result } = renderHook(() => useMarkAllNotificationsRead(), {
      wrapper,
    });

    await act(async () => {
      await result.current.mutateAsync();
    });

    expect(markAllNotificationsRead).toHaveBeenCalledWith({});
    expect(queryClient.getQueryData(['notificationUnreadCount'])).toEqual({
      unread_count: 0,
    });
    expect(queryClient.getQueryData(['notifications', 10])).toEqual({
      notifications: expect.arrayContaining([
        expect.objectContaining({ id: 1, read_at: expect.any(String) }),
        expect.objectContaining({ id: 2, read_at: expect.any(String) }),
      ]),
      pagination: notificationsResponse.pagination,
    });
    expect(
      queryClient.getQueryData<InfiniteData<NotificationsResponse>>([
        'notificationsInfinite',
      ]),
    ).toEqual({
      pages: [
        {
          notifications: expect.arrayContaining([
            expect.objectContaining({ id: 1, read_at: expect.any(String) }),
            expect.objectContaining({ id: 2, read_at: expect.any(String) }),
          ]),
          pagination: notificationsResponse.pagination,
        },
      ],
      pageParams: [null],
    });
  });

  it('exposes ApiError from markAllNotificationsRead failure', async () => {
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

    vi.mocked(markAllNotificationsRead).mockRejectedValue(error);

    const wrapper = ({ children }: React.PropsWithChildren) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );

    const { result } = renderHook(() => useMarkAllNotificationsRead(), {
      wrapper,
    });

    await act(async () => {
      await expect(result.current.mutateAsync()).rejects.toEqual(error);
    });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error).toEqual(error);
  });
});
