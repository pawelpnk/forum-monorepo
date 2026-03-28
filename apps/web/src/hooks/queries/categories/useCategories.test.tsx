import React from 'react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { useCategories } from './useCategories';

vi.mock('@forum/shared', () => ({
  getCategories: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

import { getCategories } from '@forum/shared';

describe('useCategories', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('fetches and returns categories', async () => {
    type CategoriesResponse = Awaited<ReturnType<typeof getCategories>>;

    const mockData: CategoriesResponse = [
      { id: 1, name: 'General' },
      { id: 2, name: 'Tech' },
    ];

    vi.mocked(getCategories).mockResolvedValue(mockData as CategoriesResponse);

    const queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
        },
      },
    });

    const wrapper = ({ children }: React.PropsWithChildren) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );

    const { result } = renderHook(() => useCategories(), { wrapper });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(getCategories).toHaveBeenCalledTimes(1);
    expect(getCategories).toHaveBeenCalledWith({});

    expect(result.current.data).toEqual(mockData);
  });
});
