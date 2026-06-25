import type { FilePackage } from '@forum/shared';
import { api } from '../../app/api';

export async function downloadFilePackageArchive(
  filePackage: FilePackage,
  downloadUrl: string,
) {
  const blob = await api.getBlob(downloadUrl, {
    accept: 'application/zip',
  });

  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = objectUrl;
  link.download = filePackage.zip_filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(objectUrl);
}
