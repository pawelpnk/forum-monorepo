import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createReport } from '@forum/shared';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { useCreateReport } from './useCreateReport';
import { contentReport } from './reportHookTestFixtures';

vi.mock('@forum/shared', () => ({
  createReport: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

describe('useCreateReport', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates a content report', async () => {
    vi.mocked(createReport).mockResolvedValue({ report: contentReport });

    const { result } = renderHook(() => useCreateReport(), {
      wrapper: createTestWrapper(createTestQueryClient()),
    });

    await act(async () => {
      await result.current.mutateAsync({
        reportableType: 'Post',
        reportableId: 7,
        reason: 'Spam',
      });
    });

    expect(createReport).toHaveBeenCalledWith({}, 'Post', 7, 'Spam');
  });
});
