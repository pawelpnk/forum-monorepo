import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiError, CreateCategoryResponse } from '@forum/shared';
import { useCreateCategory } from './useCreateCategory';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';

vi.mock('@forum/shared', () => ({
  createCategory: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

import { createCategory } from '@forum/shared';

const createCategoryResponse: CreateCategoryResponse = {
  category: {
    id: 1,
    name: 'General',
  },
};

describe('useCreateCategory', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('calls createCategory with the category name and invalidates categories', async () => {
    const queryClient = createTestQueryClient();
    const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries');
    let data: CreateCategoryResponse | undefined;

    vi.mocked(createCategory).mockResolvedValue(createCategoryResponse);

    const { result } = renderHook(() => useCreateCategory(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      data = await result.current.mutateAsync('General');
    });

    expect(createCategory).toHaveBeenCalledWith({}, 'General');
    expect(data).toEqual(createCategoryResponse);
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: ['categories'],
    });
  });

  it('exposes ApiError from createCategory failure', async () => {
    const queryClient = createTestQueryClient();
    const error: ApiError = {
      error: {
        code: 'validation_error',
        message: 'Name cannot be blank',
        details: {},
      },
    };

    vi.mocked(createCategory).mockRejectedValue(error);

    const { result } = renderHook(() => useCreateCategory(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await expect(result.current.mutateAsync('')).rejects.toEqual(error);
    });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error).toEqual(error);
  });
});
