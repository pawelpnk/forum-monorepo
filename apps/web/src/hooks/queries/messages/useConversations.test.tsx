import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getConversations } from '@forum/shared';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { conversation } from './messageHookTestFixtures';
import { useConversations } from './useConversations';

vi.mock('@forum/shared', () => ({
  getConversations: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

describe('useConversations', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('loads conversations', async () => {
    const queryClient = createTestQueryClient();
    vi.mocked(getConversations).mockResolvedValue({
      conversations: [conversation],
    });

    const { result } = renderHook(() => useConversations(), {
      wrapper: createTestWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(getConversations).toHaveBeenCalledWith({});
    expect(result.current.data?.conversations).toEqual([conversation]);
  });

  it('does not load when disabled', () => {
    const queryClient = createTestQueryClient();

    renderHook(() => useConversations(false), {
      wrapper: createTestWrapper(queryClient),
    });

    expect(getConversations).not.toHaveBeenCalled();
  });
});
