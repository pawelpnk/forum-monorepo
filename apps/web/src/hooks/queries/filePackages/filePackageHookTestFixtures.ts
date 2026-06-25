import type {
  FilePackage,
  FilePackageResponse,
  FilePackagesResponse,
} from '@forum/shared';

export const filePackage: FilePackage = {
  id: 12,
  name: 'Launch files',
  status: 'ready',
  public_access: true,
  download_token: 'download-token-123',
  download_url:
    'https://files.example.test/api/file_packages/download-token-123/download',
  zip_filename: 'Launch files.zip',
  download_count: 2,
  last_downloaded_at: '2026-06-24T10:00:00.000Z',
  failure_message: null,
  created_at: '2026-06-24T09:00:00.000Z',
  updated_at: '2026-06-24T09:30:00.000Z',
};

export const processingFilePackage: FilePackage = {
  ...filePackage,
  id: 13,
  name: 'Processing files',
  status: 'processing',
  public_access: false,
  download_token: 'processing-token-123',
  download_url:
    'https://files.example.test/api/file_packages/processing-token-123/download',
  zip_filename: 'Processing files.zip',
  download_count: 0,
  last_downloaded_at: null,
};

export const filePackagesResponse: FilePackagesResponse = {
  file_packages: [filePackage, processingFilePackage],
};

export const filePackageResponse: FilePackageResponse = {
  file_package: filePackage,
};
