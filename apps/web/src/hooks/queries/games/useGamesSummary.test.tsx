import { renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { getGamesSummary } from '@forum/shared';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { gamesSummaryResponse } from './gameHookTestFixtures';
import { useGamesSummary } from './useGamesSummary';

vi.mock('@forum/shared', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@forum/shared')>()),
  getGamesSummary: vi.fn(),
}));

describe('useGamesSummary', () => {
  it('loads games summary', async () => {
    vi.mocked(getGamesSummary).mockResolvedValue(gamesSummaryResponse);
    const queryClient = createTestQueryClient();

    const { result } = renderHook(() => useGamesSummary(), {
      wrapper: createTestWrapper(queryClient),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(getGamesSummary).toHaveBeenCalledWith(expect.anything());
  });
});
