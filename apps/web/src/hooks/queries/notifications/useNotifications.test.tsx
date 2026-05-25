import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type {
  ApiError,
  Notification,
  NotificationsResponse,
} from '@forum/shared';
import { useNotifications } from './useNotifications';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';

vi.mock('@forum/shared', () => ({
  getNotifications: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

import { getNotifications } from '@forum/shared';

const notification: Notification = {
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
};

const notificationsResponse: NotificationsResponse = {
  notifications: [notification],
  pagination: {
    next_cursor: notification.id,
    has_more: false,
  },
};

describe('useNotifications', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('calls getNotifications and returns data with notifications query key', async () => {
    const queryClient = createTestQueryClient();

    vi.mocked(getNotifications).mockResolvedValue(notificationsResponse);

    const { result } = renderHook(() => useNotifications(true), {
      wrapper: createTestWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(getNotifications).toHaveBeenCalledWith({}, null, 10);
    expect(result.current.data).toEqual(notificationsResponse);
    expect(
      queryClient.getQueryCache().find({
        queryKey: ['notifications', 10],
        exact: true,
      })?.state.data,
    ).toEqual(notificationsResponse);
  });

  it('exposes ApiError from getNotifications', async () => {
    const queryClient = createTestQueryClient();
    const error: ApiError = {
      error: {
        code: 'unauthorized',
        message: 'You need to sign in first',
        details: {},
      },
    };

    vi.mocked(getNotifications).mockRejectedValue(error);

    const { result } = renderHook(() => useNotifications(true), {
      wrapper: createTestWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error).toEqual(error);
  });

  it('does not call getNotifications when disabled', () => {
    const queryClient = createTestQueryClient();

    const { result } = renderHook(() => useNotifications(false), {
      wrapper: createTestWrapper(queryClient),
    });

    expect(result.current.fetchStatus).toBe('idle');
    expect(getNotifications).not.toHaveBeenCalled();
  });
});
