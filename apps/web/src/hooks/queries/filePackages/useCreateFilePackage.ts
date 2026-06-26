import {
  createFilePackage,
  type ApiError,
  type CreateFilePackageInput,
  type FilePackageResponse,
  type FilePackagesResponse,
} from '@forum/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';

export function useCreateFilePackage() {
  const queryClient = useQueryClient();

  return useMutation<FilePackageResponse, ApiError, CreateFilePackageInput>({
    mutationFn: (input) => createFilePackage(api, input),
    onSuccess: (data) => {
      queryClient.setQueriesData(
        { queryKey: ['filePackages'] },
        (current: FilePackagesResponse | undefined) => {
          if (!current) return current;

          return {
            ...current,
            file_packages: [
              data.file_package,
              ...current.file_packages.filter(
                (filePackage) => filePackage.id !== data.file_package.id,
              ),
            ],
          };
        },
      );
      void queryClient.invalidateQueries({ queryKey: ['filePackages'] });
    },
  });
}
