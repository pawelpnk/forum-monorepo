import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getAdminReports } from '@forum/shared';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { useAdminReports } from './useAdminReports';
import { reportsResponse } from './reportHookTestFixtures';

vi.mock('@forum/shared', () => ({
  getAdminReports: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

describe('useAdminReports', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('loads admin reports for the selected status', async () => {
    const queryClient = createTestQueryClient();

    vi.mocked(getAdminReports).mockResolvedValue(reportsResponse);

    const { result } = renderHook(() => useAdminReports('reviewed'), {
      wrapper: createTestWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(getAdminReports).toHaveBeenCalledWith({}, 'reviewed');
    expect(
      queryClient.getQueryCache().find({
        queryKey: ['admin', 'reports', 'reviewed'],
        exact: true,
      })?.state.data,
    ).toEqual(reportsResponse);
  });

  it('does not load admin reports when disabled', () => {
    const { result } = renderHook(() => useAdminReports('pending', false), {
      wrapper: createTestWrapper(createTestQueryClient()),
    });

    expect(result.current.fetchStatus).toBe('idle');
    expect(getAdminReports).not.toHaveBeenCalled();
  });
});
