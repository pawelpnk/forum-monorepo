import {
  getFilePackages,
  type ApiError,
  type FilePackagesResponse,
} from '@forum/shared';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../../app/api';

export function useFilePackages(enabled: boolean) {
  return useQuery<FilePackagesResponse, ApiError>({
    queryKey: ['filePackages'],
    queryFn: () => getFilePackages(api),
    enabled,
  });
}
