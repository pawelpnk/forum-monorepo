import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createRoomConversation } from '@forum/shared';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { conversation } from './messageHookTestFixtures';
import { useCreateRoomConversation } from './useCreateRoomConversation';

vi.mock('@forum/shared', () => ({
  createRoomConversation: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

describe('useCreateRoomConversation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates a room conversation and invalidates conversations', async () => {
    const queryClient = createTestQueryClient();
    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries');
    vi.mocked(createRoomConversation).mockResolvedValue({ conversation });

    const { result } = renderHook(() => useCreateRoomConversation(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({ title: 'Room', userIds: [2, 3] });
    });

    expect(createRoomConversation).toHaveBeenCalledWith({}, 'Room', [2, 3]);
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['conversations'],
    });
  });
});
