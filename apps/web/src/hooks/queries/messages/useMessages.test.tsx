import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getMessages } from '@forum/shared';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { message } from './messageHookTestFixtures';
import { useMessages } from './useMessages';

vi.mock('@forum/shared', () => ({
  getMessages: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

describe('useMessages', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('loads messages with pagination options', async () => {
    const queryClient = createTestQueryClient();
    vi.mocked(getMessages).mockResolvedValue({
      messages: [message],
      next_before_id: 10,
      has_more: true,
    });

    const { result } = renderHook(() => useMessages(3, 10), {
      wrapper: createTestWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(getMessages).toHaveBeenCalledWith({}, 3, { beforeId: 10 });
  });

  it('does not load when disabled', () => {
    const queryClient = createTestQueryClient();

    renderHook(() => useMessages(3, null, false), {
      wrapper: createTestWrapper(queryClient),
    });

    expect(getMessages).not.toHaveBeenCalled();
  });
});
