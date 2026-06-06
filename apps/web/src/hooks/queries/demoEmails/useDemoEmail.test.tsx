import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getDemoEmail } from '@forum/shared';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { useDemoEmail } from './useDemoEmail';
import { demoEmailResponse } from './demoEmailHookTestFixtures';

vi.mock('@forum/shared', () => ({
  getDemoEmail: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

describe('useDemoEmail', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('loads a demo email by id', async () => {
    const queryClient = createTestQueryClient();

    vi.mocked(getDemoEmail).mockResolvedValue(demoEmailResponse);

    const { result } = renderHook(() => useDemoEmail(1), {
      wrapper: createTestWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(getDemoEmail).toHaveBeenCalledWith({}, 1);
    expect(
      queryClient.getQueryCache().find({
        queryKey: ['demoEmail', 1],
        exact: true,
      })?.state.data,
    ).toEqual(demoEmailResponse);
  });

  it('does not load without id', () => {
    const { result } = renderHook(() => useDemoEmail(null), {
      wrapper: createTestWrapper(createTestQueryClient()),
    });

    expect(result.current.fetchStatus).toBe('idle');
    expect(getDemoEmail).not.toHaveBeenCalled();
  });
});
