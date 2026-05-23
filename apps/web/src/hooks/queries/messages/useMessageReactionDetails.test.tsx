import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getMessageReactionDetails } from '@forum/shared';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { useMessageReactionDetails } from './useMessageReactionDetails';

vi.mock('@forum/shared', () => ({
  getMessageReactionDetails: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

describe('useMessageReactionDetails', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('loads heart details when enabled', async () => {
    const queryClient = createTestQueryClient();
    vi.mocked(getMessageReactionDetails).mockResolvedValue({
      hearts: [{ id: 2, username: 'bob' }],
    });

    const { result } = renderHook(
      () => useMessageReactionDetails(3, 10, true),
      {
        wrapper: createTestWrapper(queryClient),
      },
    );

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(getMessageReactionDetails).toHaveBeenCalledWith({}, 3, 10);
  });

  it('does not load when disabled', () => {
    const queryClient = createTestQueryClient();

    renderHook(() => useMessageReactionDetails(3, 10, false), {
      wrapper: createTestWrapper(queryClient),
    });

    expect(getMessageReactionDetails).not.toHaveBeenCalled();
  });
});
