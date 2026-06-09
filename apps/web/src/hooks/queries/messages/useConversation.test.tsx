import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getConversation } from '@forum/shared';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { conversation } from './messageHookTestFixtures';
import { useConversation } from './useConversation';

vi.mock('@forum/shared', () => ({
  getConversation: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

describe('useConversation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('loads a conversation by id', async () => {
    const queryClient = createTestQueryClient();
    vi.mocked(getConversation).mockResolvedValue({ conversation });

    const { result } = renderHook(() => useConversation(3), {
      wrapper: createTestWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(getConversation).toHaveBeenCalledWith({}, 3);
  });

  it('does not load without an id', () => {
    const queryClient = createTestQueryClient();

    renderHook(() => useConversation(null), {
      wrapper: createTestWrapper(queryClient),
    });

    expect(getConversation).not.toHaveBeenCalled();
  });

  it('does not load while disabled', () => {
    const queryClient = createTestQueryClient();

    renderHook(() => useConversation(3, false), {
      wrapper: createTestWrapper(queryClient),
    });

    expect(getConversation).not.toHaveBeenCalled();
  });
});
