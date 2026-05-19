import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createDirectConversation } from '@forum/shared';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { conversation } from './messageHookTestFixtures';
import { useCreateDirectConversation } from './useCreateDirectConversation';

vi.mock('@forum/shared', () => ({
  createDirectConversation: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

describe('useCreateDirectConversation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates a direct conversation and invalidates conversations', async () => {
    const queryClient = createTestQueryClient();
    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries');
    vi.mocked(createDirectConversation).mockResolvedValue({ conversation });

    const { result } = renderHook(() => useCreateDirectConversation(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({ userId: 2 });
    });

    expect(createDirectConversation).toHaveBeenCalledWith({}, 2);
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['conversations'],
    });
  });
});
