import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createFilePackage } from '@forum/shared';
import { useCreateFilePackage } from './useCreateFilePackage';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import {
  filePackageResponse,
  filePackagesResponse,
} from './filePackageHookTestFixtures';

vi.mock('@forum/shared', () => ({
  createFilePackage: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

describe('useCreateFilePackage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates a package and prepends it to the package cache', async () => {
    const queryClient = createTestQueryClient();
    const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries');
    const file = new File(['alpha'], 'alpha.txt', { type: 'text/plain' });
    const input = {
      name: 'Launch files',
      files: [file],
      password: 'password',
      public_access: true,
    };

    queryClient.setQueryData(['filePackages'], {
      file_packages: [filePackagesResponse.file_packages[1]],
    });
    vi.mocked(createFilePackage).mockResolvedValue(filePackageResponse);

    const { result } = renderHook(() => useCreateFilePackage(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync(input);
    });

    expect(createFilePackage).toHaveBeenCalledWith({}, input);
    expect(queryClient.getQueryData(['filePackages'])).toEqual(
      filePackagesResponse,
    );
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: ['filePackages'],
    });
  });
});
