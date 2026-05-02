import React from 'react';
import { act, renderHook } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useCreateTopic } from './useCreateTopic';

vi.mock('@forum/shared', () => ({
  createTopic: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

import { createTopic } from '@forum/shared';

describe('useCreateTopic', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('calls createTopic with api, categoryId and body', async () => {
    vi.mocked(createTopic).mockResolvedValue({
      topic: {
        id: 1,
        category_id: 7,
        title: 'Hello',
        can_delete: false,
      },
    });

    const queryClient = new QueryClient({
      defaultOptions: {
        mutations: {
          retry: false,
        },
      },
    });

    const wrapper = ({ children }: React.PropsWithChildren) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );

    const { result } = renderHook(() => useCreateTopic(7), { wrapper });

    await act(async () => {
      await result.current.mutateAsync({
        topic: {
          title: 'Hello',
          body: 'First post body',
        },
      });
    });

    expect(createTopic).toHaveBeenCalledTimes(1);
    expect(createTopic).toHaveBeenCalledWith({}, 7, {
      topic: {
        title: 'Hello',
        body: 'First post body',
      },
    });
  });

  it('invalidates topics and topicCreationLimit queries on success', async () => {
    vi.mocked(createTopic).mockResolvedValue({
      topic: {
        id: 1,
        category_id: 7,
        title: 'Hello',
        can_delete: false,
      },
    });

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

    const { result } = renderHook(() => useCreateTopic(7), { wrapper });

    await act(async () => {
      await result.current.mutateAsync({
        topic: {
          title: 'Hello',
          body: 'First post body',
        },
      });
    });

    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['topics', 7],
    });
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['topicCreationLimit'],
    });
  });
});
