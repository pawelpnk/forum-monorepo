import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { deleteAdminReportable } from '@forum/shared';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { useDeleteAdminReportable } from './useDeleteAdminReportable';
import { adminContentReport } from './reportHookTestFixtures';

vi.mock('@forum/shared', () => ({
  deleteAdminReportable: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

describe('useDeleteAdminReportable', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('deletes reported content and invalidates affected queries', async () => {
    const queryClient = createTestQueryClient();
    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries');

    vi.mocked(deleteAdminReportable).mockResolvedValue({
      report: {
        ...adminContentReport,
        status: 'reviewed',
        reportable: { ...adminContentReport.reportable, deleted: true },
      },
    });

    const { result } = renderHook(() => useDeleteAdminReportable(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({
        reportId: 11,
        resolutionNote: 'Content deleted',
      });
    });

    expect(deleteAdminReportable).toHaveBeenCalledWith(
      {},
      11,
      'Content deleted',
    );
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['admin', 'reports'],
    });
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['posts'],
    });
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['lounge'],
    });
  });
});
