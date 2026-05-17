import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiError, UnreadCountResponse } from '@forum/shared';
import { useNotificationUnreadCount } from './useNotificationUnreadCount';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';

vi.mock('@forum/shared', () => ({
  getNotificationUnreadCount: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

import { getNotificationUnreadCount } from '@forum/shared';

const unreadCountResponse: UnreadCountResponse = {
  unread_count: 3,
};

describe('useNotificationUnreadCount', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('calls getNotificationUnreadCount and returns data with unread count query key', async () => {
    const queryClient = createTestQueryClient();

    vi.mocked(getNotificationUnreadCount).mockResolvedValue(
      unreadCountResponse,
    );

    const { result } = renderHook(() => useNotificationUnreadCount(true), {
      wrapper: createTestWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(getNotificationUnreadCount).toHaveBeenCalledWith({});
    expect(result.current.data).toEqual(unreadCountResponse);
    expect(
      queryClient.getQueryCache().find({
        queryKey: ['notificationUnreadCount'],
        exact: true,
      })?.state.data,
    ).toEqual(unreadCountResponse);
  });

  it('exposes ApiError from getNotificationUnreadCount', async () => {
    const queryClient = createTestQueryClient();
    const error: ApiError = {
      error: {
        code: 'unauthorized',
        message: 'You need to sign in first',
        details: {},
      },
    };

    vi.mocked(getNotificationUnreadCount).mockRejectedValue(error);

    const { result } = renderHook(() => useNotificationUnreadCount(true), {
      wrapper: createTestWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error).toEqual(error);
  });

  it('does not call getNotificationUnreadCount when disabled', () => {
    const queryClient = createTestQueryClient();

    const { result } = renderHook(() => useNotificationUnreadCount(false), {
      wrapper: createTestWrapper(queryClient),
    });

    expect(result.current.fetchStatus).toBe('idle');
    expect(getNotificationUnreadCount).not.toHaveBeenCalled();
  });
});
