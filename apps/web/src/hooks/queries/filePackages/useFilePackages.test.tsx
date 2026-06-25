import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getFilePackages } from '@forum/shared';
import { hasRefreshingFilePackages, useFilePackages } from './useFilePackages';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import {
  filePackage,
  filePackagesResponse,
} from './filePackageHookTestFixtures';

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

  it('polls only while packages are pending or processing', () => {
    expect(hasRefreshingFilePackages(filePackagesResponse)).toBe(true);
    expect(hasRefreshingFilePackages({ file_packages: [filePackage] })).toBe(
      false,
    );
    expect(hasRefreshingFilePackages()).toBe(false);
  });
});
