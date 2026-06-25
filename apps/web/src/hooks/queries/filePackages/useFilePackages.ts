import {
  getFilePackages,
  type ApiError,
  type FilePackagesResponse,
} from '@forum/shared';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../../app/api';

const pollingStatuses = new Set(['pending', 'processing']);

export function useFilePackages(enabled: boolean) {
  return useQuery<FilePackagesResponse, ApiError>({
    queryKey: ['filePackages'],
    queryFn: () => getFilePackages(api),
    enabled,
    refetchInterval: (query) =>
      hasRefreshingFilePackages(query.state.data) ? 3000 : false,
  });
}

export function hasRefreshingFilePackages(data?: FilePackagesResponse) {
  return (
    data?.file_packages.some((filePackage) =>
      pollingStatuses.has(filePackage.status),
    ) ?? false
  );
}
