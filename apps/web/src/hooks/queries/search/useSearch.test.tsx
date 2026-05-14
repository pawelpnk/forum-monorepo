import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useSearch } from './useSearch';

vi.mock('@forum/shared', () => ({
  search: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

import { search } from '@forum/shared';

type SearchResponse = Awaited<ReturnType<typeof search>>;

function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
}

function createWrapper(queryClient: QueryClient) {
  return function Wrapper({ children }: React.PropsWithChildren) {
    return (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
  };
}

describe('useSearch', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('does not call search for query shorter than two characters', () => {
    const queryClient = createQueryClient();

    renderHook(() => useSearch('r'), {
      wrapper: createWrapper(queryClient),
    });

    expect(search).not.toHaveBeenCalled();
  });

  it('calls search for valid query', async () => {
    const queryClient = createQueryClient();
    const response: SearchResponse = { query: 'rails', results: [] };

    vi.mocked(search).mockResolvedValue(response);

    const { result } = renderHook(() => useSearch('rails'), {
      wrapper: createWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(search).toHaveBeenCalledWith({}, 'rails');
    expect(result.current.data).toEqual(response);
  });
});
