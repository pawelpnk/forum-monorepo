import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiError, MeResponse } from '@forum/shared';
import { useMe } from './useMe';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';

vi.mock('@forum/shared', () => ({
  getMe: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

import { getMe } from '@forum/shared';

const meResponse: MeResponse = {
  user: {
    id: 1,
    email: 'alice@example.com',
    username: 'alice',
    role: 'member',
  },
};

describe('useMe', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('calls getMe and returns data with me query key', async () => {
    const queryClient = createTestQueryClient();

    vi.mocked(getMe).mockResolvedValue(meResponse);

    const { result } = renderHook(() => useMe(), {
      wrapper: createTestWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(getMe).toHaveBeenCalledWith({});
    expect(result.current.data).toEqual(meResponse);
    expect(
      queryClient.getQueryCache().find({
        queryKey: ['me'],
        exact: true,
      })?.state.data,
    ).toEqual(meResponse);
  });

  it('exposes ApiError from getMe', async () => {
    const queryClient = createTestQueryClient();
    const error: ApiError = {
      error: {
        code: 'unauthorized',
        message: 'You need to sign in first',
        details: {},
      },
    };

    vi.mocked(getMe).mockRejectedValue(error);

    const { result } = renderHook(() => useMe(), {
      wrapper: createTestWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error).toEqual(error);
  });

  it('does not call getMe when disabled', () => {
    const queryClient = createTestQueryClient();

    renderHook(() => useMe(false), {
      wrapper: createTestWrapper(queryClient),
    });

    expect(getMe).not.toHaveBeenCalled();
    expect(
      queryClient.getQueryCache().find({
        queryKey: ['me'],
        exact: true,
      }),
    ).toBeDefined();
  });
});
