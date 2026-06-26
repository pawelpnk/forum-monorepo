import { describe, expect, it, vi } from 'vitest';
import {
  createFilePackage,
  filePackageDownloadPath,
  type ApiClient,
} from '@forum/shared';
import { filePackageResponse } from '../hooks/queries/filePackages/filePackageHookTestFixtures';

describe('file package API helpers', () => {
  it('sends package creation as multipart form data', async () => {
    const post = vi.fn().mockResolvedValue(filePackageResponse);
    const api = { post } as unknown as ApiClient;
    const file = new File(['alpha'], 'alpha.txt', { type: 'text/plain' });

    await createFilePackage(api, {
      name: 'Launch files',
      files: [file],
      password: 'secret',
      public_access: true,
    });

    const [path, body] = post.mock.calls[0];

    expect(path).toBe('/file_packages');
    expect(body).toBeInstanceOf(FormData);
    expect(body.get('file_package[name]')).toBe('Launch files');
    expect(body.get('file_package[password]')).toBe('secret');
    expect(body.get('file_package[public_access]')).toBe('true');
    expect(body.getAll('file_package[files][]')).toEqual([file]);
  });

  it('builds token download paths without database ids', () => {
    expect(filePackageDownloadPath('token/with unsafe chars')).toBe(
      '/file_packages/token%2Fwith%20unsafe%20chars/download',
    );
  });
});
