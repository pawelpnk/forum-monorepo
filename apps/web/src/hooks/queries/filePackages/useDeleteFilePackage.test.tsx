import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { deleteFilePackage } from '@forum/shared';
import { useDeleteFilePackage } from './useDeleteFilePackage';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import {
  filePackage,
  filePackagesResponse,
} from './filePackageHookTestFixtures';

vi.mock('@forum/shared', () => ({
  deleteFilePackage: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

describe('useDeleteFilePackage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('deletes a package and removes it from the package cache', async () => {
    const queryClient = createTestQueryClient();

    queryClient.setQueryData(['filePackages'], filePackagesResponse);
    vi.mocked(deleteFilePackage).mockResolvedValue(undefined);

    const { result } = renderHook(() => useDeleteFilePackage(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync(filePackage.id);
    });

    expect(deleteFilePackage).toHaveBeenCalledWith({}, filePackage.id);
    expect(queryClient.getQueryData(['filePackages'])).toEqual({
      file_packages: [filePackagesResponse.file_packages[1]],
    });
  });
});
