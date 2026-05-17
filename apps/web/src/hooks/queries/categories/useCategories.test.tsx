import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiError } from '@forum/shared';
import { useCategories } from './useCategories';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';

vi.mock('@forum/shared', () => ({
  getCategories: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

import { getCategories } from '@forum/shared';

type CategoriesResponse = Awaited<ReturnType<typeof getCategories>>;

const categoriesResponse: CategoriesResponse = [
  { id: 1, name: 'General' },
  { id: 2, name: 'Tech' },
];

describe('useCategories', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('calls getCategories and returns data with categories query key', async () => {
    const queryClient = createTestQueryClient();

    vi.mocked(getCategories).mockResolvedValue(categoriesResponse);

    const { result } = renderHook(() => useCategories(), {
      wrapper: createTestWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(getCategories).toHaveBeenCalledWith({});
    expect(result.current.data).toEqual(categoriesResponse);
    expect(
      queryClient.getQueryCache().find({
        queryKey: ['categories'],
        exact: true,
      })?.state.data,
    ).toEqual(categoriesResponse);
  });

  it('exposes ApiError from getCategories', async () => {
    const queryClient = createTestQueryClient();
    const error: ApiError = {
      error: {
        code: 'unauthorized',
        message: 'You need to sign in first',
        details: {},
      },
    };

    vi.mocked(getCategories).mockRejectedValue(error);

    const { result } = renderHook(() => useCategories(), {
      wrapper: createTestWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error).toEqual(error);
  });
});
