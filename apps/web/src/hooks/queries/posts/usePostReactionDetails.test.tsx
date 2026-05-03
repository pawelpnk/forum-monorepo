import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { usePostReactionDetails } from './usePostReactionDetails';

vi.mock('@forum/shared', () => ({
  getPostReactionDetails: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

import { getPostReactionDetails } from '@forum/shared';

type PostReactionDetailsResponse = Awaited<
  ReturnType<typeof getPostReactionDetails>
>;

describe('usePostReactionDetails', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('enabled true calls shared endpoint', async () => {
    const mockData: PostReactionDetailsResponse = {
      likes: [{ id: 1, username: 'alice' }],
      dislikes: [{ id: 2, username: 'bob' }],
    };

    vi.mocked(getPostReactionDetails).mockResolvedValue(mockData);

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const wrapper = ({ children }: React.PropsWithChildren) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );

    const { result } = renderHook(() => usePostReactionDetails(7, 5, true), {
      wrapper,
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(getPostReactionDetails).toHaveBeenCalledWith({}, 7, 5);
  });

  it('enabled false does not call shared endpoint', () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const wrapper = ({ children }: React.PropsWithChildren) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );

    const { result } = renderHook(() => usePostReactionDetails(7, 5, false), {
      wrapper,
    });

    expect(result.current.fetchStatus).toBe('idle');
    expect(getPostReactionDetails).not.toHaveBeenCalled();
  });

  it("uses queryKey ['postReactionDetails', topicId, postId]", async () => {
    vi.mocked(getPostReactionDetails).mockResolvedValue({
      likes: [],
      dislikes: [],
    });

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const wrapper = ({ children }: React.PropsWithChildren) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );

    renderHook(() => usePostReactionDetails(7, 5, true), { wrapper });

    await waitFor(() => {
      expect(
        queryClient.getQueryState(['postReactionDetails', 7, 5]),
      ).toBeDefined();
    });
  });

  it('returns data', async () => {
    const mockData: PostReactionDetailsResponse = {
      likes: [{ id: 1, username: 'alice' }],
      dislikes: [],
    };

    vi.mocked(getPostReactionDetails).mockResolvedValue(mockData);

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const wrapper = ({ children }: React.PropsWithChildren) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );

    const { result } = renderHook(() => usePostReactionDetails(7, 5, true), {
      wrapper,
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data).toEqual(mockData);
  });
});
