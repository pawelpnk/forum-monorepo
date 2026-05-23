import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { markConversationRead } from '@forum/shared';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { useMarkConversationRead } from './useMarkConversationRead';

vi.mock('@forum/shared', () => ({
  markConversationRead: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

describe('useMarkConversationRead', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('marks a conversation as read and invalidates related queries', async () => {
    const queryClient = createTestQueryClient();
    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries');
    vi.mocked(markConversationRead).mockResolvedValue({
      last_read_message_id: 10,
      last_read_at: '2026-05-17T10:00:00Z',
    });

    const { result } = renderHook(() => useMarkConversationRead(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({ conversationId: 3, messageId: 10 });
    });

    expect(markConversationRead).toHaveBeenCalledWith({}, 3, 10);
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['conversations'],
    });
  });
});
