import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { filePackage } from '../../hooks/queries/filePackages/filePackageHookTestFixtures';
import { getAccessToken } from '../../app/auth/authSession';
import {
  downloadFilePackageArchive,
  filePackageDownloadRequestUrl,
} from './downloadFilePackageArchive';

vi.mock('../../app/auth/authSession', () => ({
  getAccessToken: vi.fn(),
}));

const fetchMock = vi.fn();
const createObjectURLMock = vi.fn();
const revokeObjectURLMock = vi.fn();
const originalCreateObjectURL = URL.createObjectURL;
const originalRevokeObjectURL = URL.revokeObjectURL;

describe('downloadFilePackageArchive', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    fetchMock.mockReset();
    createObjectURLMock.mockReset();
    revokeObjectURLMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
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
    vi.unstubAllGlobals();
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

  it('fetches the archive with bearer auth and triggers a browser download', async () => {
    const blob = new Blob(['archive'], { type: 'application/zip' });
    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => undefined);
    const removeSpy = vi
      .spyOn(HTMLAnchorElement.prototype, 'remove')
      .mockImplementation(() => undefined);
    const appendChildSpy = vi.spyOn(document.body, 'appendChild');

    vi.mocked(getAccessToken).mockReturnValue('access-token');
    fetchMock.mockResolvedValue({
      ok: true,
      blob: vi.fn().mockResolvedValue(blob),
    });

    await downloadFilePackageArchive(filePackage, filePackage.download_url);

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/file_packages/download-token-123/download',
      {
        credentials: 'include',
        headers: { Authorization: 'Bearer access-token' },
      },
    );
    expect(createObjectURLMock).toHaveBeenCalledWith(blob);
    expect(appendChildSpy).toHaveBeenCalled();
    const link = appendChildSpy.mock.calls[0]?.[0] as HTMLAnchorElement;
    expect(link.href).toBe('blob:archive');
    expect(link.download).toBe(filePackage.zip_filename);
    expect(clickSpy).toHaveBeenCalled();
    expect(removeSpy).toHaveBeenCalled();
    expect(revokeObjectURLMock).toHaveBeenCalledWith('blob:archive');
  });

  it('uses an empty headers object when there is no access token', async () => {
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(
      () => undefined,
    );
    vi.spyOn(HTMLAnchorElement.prototype, 'remove').mockImplementation(
      () => undefined,
    );

    vi.mocked(getAccessToken).mockReturnValue(null);
    fetchMock.mockResolvedValue({
      ok: true,
      blob: vi.fn().mockResolvedValue(new Blob(['archive'])),
    });

    await downloadFilePackageArchive(filePackage, filePackage.download_url);

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/file_packages/download-token-123/download',
      {
        credentials: 'include',
        headers: {},
      },
    );
  });

  it('throws when the download response is not ok', async () => {
    vi.mocked(getAccessToken).mockReturnValue('access-token');
    fetchMock.mockResolvedValue({
      ok: false,
      blob: vi.fn(),
    });

    await expect(
      downloadFilePackageArchive(filePackage, filePackage.download_url),
    ).rejects.toThrow('Download failed.');
    expect(createObjectURLMock).not.toHaveBeenCalled();
  });
});

describe('filePackageDownloadRequestUrl', () => {
  it('normalizes absolute backend URLs to the frontend API proxy path', () => {
    expect(
      filePackageDownloadRequestUrl(
        'http://localhost:3000/file_packages/abc/download',
      ),
    ).toBe('/api/file_packages/abc/download');
  });

  it('keeps already proxied API paths proxied only once', () => {
    expect(
      filePackageDownloadRequestUrl('/api/file_packages/abc/download?x=1'),
    ).toBe('/api/file_packages/abc/download?x=1');
  });

  it('adds the API proxy prefix to relative backend paths', () => {
    expect(filePackageDownloadRequestUrl('/file_packages/abc/download')).toBe(
      '/api/file_packages/abc/download',
    );
  });

  it('preserves query strings from absolute API URLs', () => {
    expect(
      filePackageDownloadRequestUrl(
        'https://files.example.test/api/file_packages/abc/download?download=1',
      ),
    ).toBe('/api/file_packages/abc/download?download=1');
  });
});
