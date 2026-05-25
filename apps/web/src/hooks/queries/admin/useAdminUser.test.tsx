import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getAdminUser } from '@forum/shared';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { useAdminUser } from './useAdminUser';
import { adminUser } from './adminHookTestFixtures';

vi.mock('@forum/shared', () => ({
  getAdminUser: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

describe('useAdminUser', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('loads an admin user detail', async () => {
    const queryClient = createTestQueryClient();
    vi.mocked(getAdminUser).mockResolvedValue({ user: adminUser });

    const { result } = renderHook(() => useAdminUser(adminUser.id), {
      wrapper: createTestWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(getAdminUser).toHaveBeenCalledWith({}, adminUser.id);
    expect(result.current.data?.user).toEqual(adminUser);
  });

  it('does not load with a null user id', () => {
    const queryClient = createTestQueryClient();

    renderHook(() => useAdminUser(null), {
      wrapper: createTestWrapper(queryClient),
    });

    expect(getAdminUser).not.toHaveBeenCalled();
  });
});
