import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { toggleMessageReaction } from '@forum/shared';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { message } from './messageHookTestFixtures';
import { useToggleMessageReaction } from './useToggleMessageReaction';

vi.mock('@forum/shared', () => ({
  toggleMessageReaction: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

describe('useToggleMessageReaction', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('toggles a heart and invalidates message queries', async () => {
    const queryClient = createTestQueryClient();
    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries');
    vi.mocked(toggleMessageReaction).mockResolvedValue({ message });

    const { result } = renderHook(() => useToggleMessageReaction(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({ conversationId: 3, messageId: 10 });
    });

    expect(toggleMessageReaction).toHaveBeenCalledWith({}, 3, 10, 'heart');
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['messages', 3],
    });
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['messageReactionDetails', 3, 10],
    });
  });
});
