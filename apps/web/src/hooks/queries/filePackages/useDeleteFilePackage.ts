import {
  deleteFilePackage,
  type ApiError,
  type FilePackagesResponse,
} from '@forum/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';

export function useDeleteFilePackage() {
  const queryClient = useQueryClient();

  return useMutation<void, ApiError, number>({
    mutationFn: (filePackageId) => deleteFilePackage(api, filePackageId),
    onSuccess: (_data, filePackageId) => {
      queryClient.setQueriesData(
        { queryKey: ['filePackages'] },
        (current: FilePackagesResponse | undefined) => {
          if (!current) return current;

          return {
            ...current,
            file_packages: current.file_packages.filter(
              (filePackage) => filePackage.id !== filePackageId,
            ),
          };
        },
      );
    },
  });
}
