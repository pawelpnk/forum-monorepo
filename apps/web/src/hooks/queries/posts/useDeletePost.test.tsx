import React from 'react';
import { act, renderHook } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useDeletePost } from './useDeletePost';

vi.mock('@forum/shared', () => ({
  deletePost: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

import { deletePost } from '@forum/shared';

describe('useDeletePost', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("invalidates ['posts', topicId] on success", async () => {
    vi.mocked(deletePost).mockResolvedValue(undefined);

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

    const { result } = renderHook(() => useDeletePost(7), { wrapper });

    await act(async () => {
      await result.current.mutateAsync(3);
    });

    expect(deletePost).toHaveBeenCalledWith({}, 7, 3);
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['posts', 7],
    });
  });
});
