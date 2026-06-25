import type { FilePackage } from '@forum/shared';
import { getAccessToken } from '../../app/auth/authSession';

const apiBasePath = '/api';

export async function downloadFilePackageArchive(
  filePackage: FilePackage,
  downloadUrl: string,
) {
  const accessToken = getAccessToken();
  const response = await fetch(filePackageDownloadRequestUrl(downloadUrl), {
    credentials: 'include',
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
  });

  if (!response.ok) {
    throw new Error('Download failed.');
  }

  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = objectUrl;
  link.download = filePackage.zip_filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(objectUrl);
}

export function filePackageDownloadRequestUrl(downloadUrl: string) {
  const path = downloadUrlPath(downloadUrl);
  const normalizedPath = path.replace(/^\/+/, '');

  return normalizedPath.startsWith('api/')
    ? `/${normalizedPath}`
    : `${apiBasePath}/${normalizedPath}`;
}

function downloadUrlPath(downloadUrl: string) {
  if (!/^https?:\/\//i.test(downloadUrl)) return downloadUrl;

  const url = new URL(downloadUrl);

  return `${url.pathname}${url.search}`;
}
