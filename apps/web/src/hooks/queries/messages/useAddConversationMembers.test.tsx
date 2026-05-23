import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { addConversationMembers } from '@forum/shared';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { conversation } from './messageHookTestFixtures';
import { useAddConversationMembers } from './useAddConversationMembers';

vi.mock('@forum/shared', () => ({
  addConversationMembers: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

describe('useAddConversationMembers', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('adds members and invalidates conversation queries', async () => {
    const queryClient = createTestQueryClient();
    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries');
    vi.mocked(addConversationMembers).mockResolvedValue({ conversation });

    const { result } = renderHook(() => useAddConversationMembers(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({ conversationId: 3, userIds: [4] });
    });

    expect(addConversationMembers).toHaveBeenCalledWith({}, 3, [4]);
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['conversations'],
    });
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['conversation', 3],
    });
  });
});
