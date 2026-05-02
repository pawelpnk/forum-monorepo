import React from 'react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { useTopicCreationLimit } from './useTopicCreationLimit';

vi.mock('@forum/shared', () => ({
  getTopicCreationLimit: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

import { getTopicCreationLimit } from '@forum/shared';

type TopicCreationLimitResponse = Awaited<
  ReturnType<typeof getTopicCreationLimit>
>;

describe('useTopicCreationLimit', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('calls getTopicCreationLimit when enabled is true', async () => {
    const mockData: TopicCreationLimitResponse = {
      limit: 3,
      used: 1,
      remaining: 2,
      unlimited: false,
    };

    vi.mocked(getTopicCreationLimit).mockResolvedValue(mockData);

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

    const { result } = renderHook(() => useTopicCreationLimit(true), {
      wrapper,
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(getTopicCreationLimit).toHaveBeenCalledTimes(1);
    expect(getTopicCreationLimit).toHaveBeenCalledWith({});
  });

  it('does not call getTopicCreationLimit when enabled is false', () => {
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

    const { result } = renderHook(() => useTopicCreationLimit(false), {
      wrapper,
    });

    expect(result.current.fetchStatus).toBe('idle');
    expect(getTopicCreationLimit).not.toHaveBeenCalled();
  });

  it('uses queryKey topicCreationLimit', async () => {
    vi.mocked(getTopicCreationLimit).mockResolvedValue({
      limit: 3,
      used: 1,
      remaining: 2,
      unlimited: false,
    });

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

    renderHook(() => useTopicCreationLimit(true), { wrapper });

    await waitFor(() => {
      expect(queryClient.getQueryState(['topicCreationLimit'])).toBeDefined();
    });
  });

  it('returns limit data from shared endpoint', async () => {
    const mockData: TopicCreationLimitResponse = {
      limit: 3,
      used: 2,
      remaining: 1,
      unlimited: false,
    };

    vi.mocked(getTopicCreationLimit).mockResolvedValue(mockData);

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

    const { result } = renderHook(() => useTopicCreationLimit(true), {
      wrapper,
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data).toEqual(mockData);
  });
});
