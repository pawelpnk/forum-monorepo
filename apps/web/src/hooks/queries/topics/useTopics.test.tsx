import React from 'react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { useTopics } from './useTopics';

vi.mock('@forum/shared', () => ({
  getCategoryTopics: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

import { getCategoryTopics } from '@forum/shared';

type TopicsResponse = Awaited<ReturnType<typeof getCategoryTopics>>;

describe('useTopics', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('fetches and returns topics for category id', async () => {
    const mockData: TopicsResponse = [
      { id: 1, category_id: 7, title: 'Welcome', can_delete: false },
      { id: 2, category_id: 7, title: 'Announcements', can_delete: false },
    ];

    vi.mocked(getCategoryTopics).mockResolvedValue(mockData);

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

    const { result } = renderHook(() => useTopics(7), { wrapper });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(getCategoryTopics).toHaveBeenCalledTimes(1);
    expect(getCategoryTopics).toHaveBeenCalledWith({}, 7);
    expect(result.current.data).toEqual(mockData);
  });

  it('does not fetch topics when category id is null', async () => {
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

    const { result } = renderHook(() => useTopics(null), { wrapper });

    expect(result.current.fetchStatus).toBe('idle');
    expect(getCategoryTopics).not.toHaveBeenCalled();
  });
});
