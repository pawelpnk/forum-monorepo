import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createUserRestriction } from '@forum/shared';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { useCreateUserRestriction } from './useCreateUserRestriction';
import { userRestriction } from './adminHookTestFixtures';

vi.mock('@forum/shared', () => ({
  createUserRestriction: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

describe('useCreateUserRestriction', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates a user restriction and invalidates admin users', async () => {
    const queryClient = createTestQueryClient();
    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries');
    vi.mocked(createUserRestriction).mockResolvedValue({
      restriction: userRestriction,
    });

    const { result } = renderHook(() => useCreateUserRestriction(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({
        userId: 7,
        kind: 'posting_ban',
        reason: 'Spam',
        duration: '1_day',
        blockedAreas: ['forum', 'messaging'],
      });
    });

    expect(createUserRestriction).toHaveBeenCalledWith({}, 7, {
      restriction: {
        kind: 'posting_ban',
        reason: 'Spam',
        duration: '1_day',
        blocked_areas: ['forum', 'messaging'],
      },
    });
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['admin', 'users'],
    });
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['admin', 'users', 7],
    });
  });
});
