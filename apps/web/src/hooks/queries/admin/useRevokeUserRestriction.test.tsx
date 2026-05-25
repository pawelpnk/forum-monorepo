import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { revokeUserRestriction } from '@forum/shared';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { useRevokeUserRestriction } from './useRevokeUserRestriction';
import { userRestriction } from './adminHookTestFixtures';

vi.mock('@forum/shared', () => ({
  revokeUserRestriction: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

describe('useRevokeUserRestriction', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('revokes a user restriction and invalidates admin users', async () => {
    const queryClient = createTestQueryClient();
    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries');
    vi.mocked(revokeUserRestriction).mockResolvedValue({
      restriction: userRestriction,
    });

    const { result } = renderHook(() => useRevokeUserRestriction(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({
        userId: 7,
        restrictionId: userRestriction.id,
      });
    });

    expect(revokeUserRestriction).toHaveBeenCalledWith({}, userRestriction.id);
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['admin', 'users'],
    });
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['admin', 'users', 7],
    });
  });
});
