import React from 'react';
import { act, renderHook } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useDeleteTopic } from './useDeleteTopic';

vi.mock('@forum/shared', () => ({
  deleteTopic: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

import { deleteTopic } from '@forum/shared';

describe('useDeleteTopic', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("invalidates ['topics', categoryId] on success", async () => {
    vi.mocked(deleteTopic).mockResolvedValue(undefined);

    const queryClient = new QueryClient({
      defaultOptions: {
        mutations: {
          retry: false,
        },
      },
    });
    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries');

    const wrapper = ({ children }: React.PropsWithChildren) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );

    const { result } = renderHook(() => useDeleteTopic(5), { wrapper });

    await act(async () => {
      await result.current.mutateAsync(9);
    });

    expect(deleteTopic).toHaveBeenCalledWith({}, 5, 9);
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['topics', 5],
    });
  });
});
