const apiBasePath = '/api';

export function toAbsoluteDownloadUrl(downloadUrl: string) {
  if (/^https?:\/\//i.test(downloadUrl)) {
    return downloadUrl;
  }

  const normalizedPath = downloadUrl.replace(/^\/+/, '');
  const path = normalizedPath.startsWith('api/')
    ? `/${normalizedPath}`
    : `${apiBasePath}/${normalizedPath}`;

  return new URL(path, window.location.origin).toString();
}
