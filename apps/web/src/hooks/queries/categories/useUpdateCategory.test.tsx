import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiError, UpdateCategoryResponse } from '@forum/shared';
import { useUpdateCategory } from './useUpdateCategory';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';

vi.mock('@forum/shared', () => ({
  updateCategory: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

import { updateCategory } from '@forum/shared';

const updateCategoryResponse: UpdateCategoryResponse = {
  category: {
    id: 7,
    name: 'Renamed',
  },
};

describe('useUpdateCategory', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('calls updateCategory with id and name and invalidates categories', async () => {
    const queryClient = createTestQueryClient();
    const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries');
    let data: UpdateCategoryResponse | undefined;

    vi.mocked(updateCategory).mockResolvedValue(updateCategoryResponse);

    const { result } = renderHook(() => useUpdateCategory(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      data = await result.current.mutateAsync({
        categoryId: 7,
        name: 'Renamed',
      });
    });

    expect(updateCategory).toHaveBeenCalledWith({}, 7, 'Renamed');
    expect(data).toEqual(updateCategoryResponse);
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: ['categories'],
    });
  });

  it('exposes ApiError from updateCategory failure', async () => {
    const queryClient = createTestQueryClient();
    const error: ApiError = {
      error: {
        code: 'validation_error',
        message: 'Name cannot be blank',
        details: {},
      },
    };

    vi.mocked(updateCategory).mockRejectedValue(error);

    const { result } = renderHook(() => useUpdateCategory(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await expect(
        result.current.mutateAsync({
          categoryId: 7,
          name: '',
        }),
      ).rejects.toEqual(error);
    });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error).toEqual(error);
  });
});
