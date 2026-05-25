import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getAdminUsers } from '@forum/shared';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { useAdminUsers } from './useAdminUsers';
import { adminUser } from './adminHookTestFixtures';

vi.mock('@forum/shared', () => ({
  getAdminUsers: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

describe('useAdminUsers', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('loads admin users', async () => {
    const queryClient = createTestQueryClient();
    vi.mocked(getAdminUsers).mockResolvedValue({ users: [adminUser] });

    const { result } = renderHook(() => useAdminUsers(), {
      wrapper: createTestWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(getAdminUsers).toHaveBeenCalledWith({});
    expect(result.current.data?.users).toEqual([adminUser]);
  });

  it('does not load when disabled', () => {
    const queryClient = createTestQueryClient();

    renderHook(() => useAdminUsers(false), {
      wrapper: createTestWrapper(queryClient),
    });

    expect(getAdminUsers).not.toHaveBeenCalled();
  });
});
