import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiError } from '@forum/shared';
import { useDeleteCategory } from './useDeleteCategory';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';

vi.mock('@forum/shared', () => ({
  deleteCategory: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

import { deleteCategory } from '@forum/shared';

describe('useDeleteCategory', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('calls deleteCategory with id and invalidates categories', async () => {
    const queryClient = createTestQueryClient();
    const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries');
    let data: void;

    vi.mocked(deleteCategory).mockResolvedValue(undefined);

    const { result } = renderHook(() => useDeleteCategory(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      data = await result.current.mutateAsync(7);
    });

    expect(deleteCategory).toHaveBeenCalledWith({}, 7);
    expect(data).toBeUndefined();
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: ['categories'],
    });
  });

  it('exposes ApiError from deleteCategory failure', async () => {
    const queryClient = createTestQueryClient();
    const error: ApiError = {
      error: {
        code: 'forbidden',
        message: 'Forbidden',
        details: {},
      },
    };

    vi.mocked(deleteCategory).mockRejectedValue(error);

    const { result } = renderHook(() => useDeleteCategory(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await expect(result.current.mutateAsync(7)).rejects.toEqual(error);
    });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error).toEqual(error);
  });
});
