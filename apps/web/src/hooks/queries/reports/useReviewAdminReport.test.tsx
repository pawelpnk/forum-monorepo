import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { reviewAdminReport } from '@forum/shared';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { useReviewAdminReport } from './useReviewAdminReport';
import { adminContentReport } from './reportHookTestFixtures';

vi.mock('@forum/shared', () => ({
  reviewAdminReport: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

describe('useReviewAdminReport', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('reviews a report and invalidates admin reports', async () => {
    const queryClient = createTestQueryClient();
    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries');

    vi.mocked(reviewAdminReport).mockResolvedValue({
      report: { ...adminContentReport, status: 'reviewed' },
    });

    const { result } = renderHook(() => useReviewAdminReport(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({
        reportId: 11,
        resolutionNote: 'Dismissed',
      });
    });

    expect(reviewAdminReport).toHaveBeenCalledWith({}, 11, 'Dismissed');
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['admin', 'reports'],
    });
  });
});
