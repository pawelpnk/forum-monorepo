import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getMessages } from '@forum/shared';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { message } from './messageHookTestFixtures';
import { useFetchMessagesPage } from './useFetchMessagesPage';

vi.mock('@forum/shared', () => ({
  getMessages: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

describe('useFetchMessagesPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('fetches a messages page with the existing messages query key shape', async () => {
    const queryClient = createTestQueryClient();
    const response = {
      messages: [message],
      next_before_id: 10,
      has_more: true,
    };
    vi.mocked(getMessages).mockResolvedValue(response);

    const { result } = renderHook(() => useFetchMessagesPage(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await result.current(3, 10);
    });

    expect(getMessages).toHaveBeenCalledWith({}, 3, { beforeId: 10 });
    expect(queryClient.getQueryData(['messages', 3, 10])).toEqual(response);
  });

  it('fetches the latest messages page without pagination options', async () => {
    const queryClient = createTestQueryClient();
    vi.mocked(getMessages).mockResolvedValue({
      messages: [message],
      next_before_id: null,
      has_more: false,
    });

    const { result } = renderHook(() => useFetchMessagesPage(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await result.current(3, null);
    });

    expect(getMessages).toHaveBeenCalledWith({}, 3, undefined);
  });
});
