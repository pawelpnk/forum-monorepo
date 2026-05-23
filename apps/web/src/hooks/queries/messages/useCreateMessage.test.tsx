import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createMessage } from '@forum/shared';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { message } from './messageHookTestFixtures';
import { useCreateMessage } from './useCreateMessage';

vi.mock('@forum/shared', () => ({
  createMessage: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

describe('useCreateMessage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates a message and invalidates related queries', async () => {
    const queryClient = createTestQueryClient();
    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries');
    vi.mocked(createMessage).mockResolvedValue({ message });

    const { result } = renderHook(() => useCreateMessage(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({ conversationId: 3, body: 'Hello' });
    });

    expect(createMessage).toHaveBeenCalledWith({}, 3, 'Hello');
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['conversations'],
    });
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['conversation', 3],
    });
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['messages', 3],
    });
  });
});
