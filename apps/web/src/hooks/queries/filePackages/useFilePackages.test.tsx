import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getFilePackages } from '@forum/shared';
import { useFilePackages } from './useFilePackages';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { filePackagesResponse } from './filePackageHookTestFixtures';

vi.mock('@forum/shared', () => ({
  getFilePackages: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

describe('useFilePackages', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('loads file packages when enabled', async () => {
    const queryClient = createTestQueryClient();

    vi.mocked(getFilePackages).mockResolvedValue(filePackagesResponse);

    const { result } = renderHook(() => useFilePackages(true), {
      wrapper: createTestWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.data).toEqual(filePackagesResponse);
    });

    expect(getFilePackages).toHaveBeenCalledWith({});
  });
});
