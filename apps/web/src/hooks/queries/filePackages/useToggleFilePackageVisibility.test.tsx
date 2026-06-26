import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { toggleFilePackageVisibility } from '@forum/shared';
import { useToggleFilePackageVisibility } from './useToggleFilePackageVisibility';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import {
  filePackage,
  filePackageResponse,
  filePackagesResponse,
} from './filePackageHookTestFixtures';

vi.mock('@forum/shared', () => ({
  toggleFilePackageVisibility: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

describe('useToggleFilePackageVisibility', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('toggles visibility and updates the package cache', async () => {
    const queryClient = createTestQueryClient();
    const privatePackage = { ...filePackage, public_access: false };

    queryClient.setQueryData(['filePackages'], filePackagesResponse);
    vi.mocked(toggleFilePackageVisibility).mockResolvedValue({
      file_package: privatePackage,
    });

    const { result } = renderHook(() => useToggleFilePackageVisibility(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({
        filePackageId: filePackage.id,
        publicAccess: false,
      });
    });

    expect(toggleFilePackageVisibility).toHaveBeenCalledWith(
      {},
      filePackage.id,
      false,
    );
    expect(queryClient.getQueryData(['filePackages'])).toEqual({
      file_packages: [privatePackage, filePackagesResponse.file_packages[1]],
    });
  });

  it('returns mutation data', async () => {
    const queryClient = createTestQueryClient();

    vi.mocked(toggleFilePackageVisibility).mockResolvedValue(
      filePackageResponse,
    );

    const { result } = renderHook(() => useToggleFilePackageVisibility(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await expect(
        result.current.mutateAsync({
          filePackageId: filePackage.id,
          publicAccess: true,
        }),
      ).resolves.toEqual(filePackageResponse);
    });
  });
});
