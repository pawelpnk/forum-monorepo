import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getAdminReportsPendingCount } from '@forum/shared';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { useAdminReportsPendingCount } from './useAdminReportsPendingCount';

vi.mock('@forum/shared', () => ({
  getAdminReportsPendingCount: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

describe('useAdminReportsPendingCount', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('loads the pending reports count', async () => {
    vi.mocked(getAdminReportsPendingCount).mockResolvedValue({
      pending_count: 3,
    });

    const { result } = renderHook(() => useAdminReportsPendingCount(), {
      wrapper: createTestWrapper(createTestQueryClient()),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(getAdminReportsPendingCount).toHaveBeenCalledWith({});
    expect(result.current.data).toEqual({ pending_count: 3 });
  });

  it('does not load the pending reports count when disabled', () => {
    const { result } = renderHook(() => useAdminReportsPendingCount(false), {
      wrapper: createTestWrapper(createTestQueryClient()),
    });

    expect(result.current.fetchStatus).toBe('idle');
    expect(getAdminReportsPendingCount).not.toHaveBeenCalled();
  });
});
