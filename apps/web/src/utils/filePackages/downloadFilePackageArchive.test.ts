import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { filePackage } from '../../hooks/queries/filePackages/filePackageHookTestFixtures';
import { api } from '../../app/api';
import { downloadFilePackageArchive } from './downloadFilePackageArchive';

vi.mock('../../app/api', () => ({
  api: {
    getBlob: vi.fn(),
  },
}));

const createObjectURLMock = vi.fn();
const revokeObjectURLMock = vi.fn();
const originalCreateObjectURL = URL.createObjectURL;
const originalRevokeObjectURL = URL.revokeObjectURL;

describe('downloadFilePackageArchive', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    createObjectURLMock.mockReset();
    revokeObjectURLMock.mockReset();
    Object.defineProperty(URL, 'createObjectURL', {
      configurable: true,
      value: createObjectURLMock,
    });
    Object.defineProperty(URL, 'revokeObjectURL', {
      configurable: true,
      value: revokeObjectURLMock,
    });
    createObjectURLMock.mockReturnValue('blob:archive');
  });

  afterEach(() => {
    vi.restoreAllMocks();
    Object.defineProperty(URL, 'createObjectURL', {
      configurable: true,
      value: originalCreateObjectURL,
    });
    Object.defineProperty(URL, 'revokeObjectURL', {
      configurable: true,
      value: originalRevokeObjectURL,
    });
  });

  it('downloads the archive blob through the API client and triggers a browser download', async () => {
    const blob = new Blob(['archive'], { type: 'application/zip' });
    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => undefined);
    const removeSpy = vi
      .spyOn(HTMLAnchorElement.prototype, 'remove')
      .mockImplementation(() => undefined);
    const appendChildSpy = vi.spyOn(document.body, 'appendChild');

    vi.mocked(api.getBlob).mockResolvedValue(blob);

    await downloadFilePackageArchive(filePackage, filePackage.download_url);

    expect(api.getBlob).toHaveBeenCalledWith(filePackage.download_url, {
      accept: 'application/zip',
    });
    expect(createObjectURLMock).toHaveBeenCalledWith(blob);
    expect(appendChildSpy).toHaveBeenCalled();
    const link = appendChildSpy.mock.calls[0]?.[0] as HTMLAnchorElement;
    expect(link.href).toBe('blob:archive');
    expect(link.download).toBe(filePackage.zip_filename);
    expect(clickSpy).toHaveBeenCalled();
    expect(removeSpy).toHaveBeenCalled();
    expect(revokeObjectURLMock).toHaveBeenCalledWith('blob:archive');
  });

  it('propagates API client download errors', async () => {
    vi.mocked(api.getBlob).mockRejectedValue(new Error('Download failed.'));

    await expect(
      downloadFilePackageArchive(filePackage, filePackage.download_url),
    ).rejects.toThrow('Download failed.');
    expect(createObjectURLMock).not.toHaveBeenCalled();
  });
});
