import {
  toggleFilePackageVisibility,
  type ApiError,
  type FilePackageResponse,
  type FilePackagesResponse,
} from '@forum/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';

type Variables = {
  filePackageId: number;
  publicAccess: boolean;
};

export function useToggleFilePackageVisibility() {
  const queryClient = useQueryClient();

  return useMutation<FilePackageResponse, ApiError, Variables>({
    mutationFn: ({ filePackageId, publicAccess }) =>
      toggleFilePackageVisibility(api, filePackageId, publicAccess),
    onSuccess: (data) => {
      queryClient.setQueriesData(
        { queryKey: ['filePackages'] },
        (current: FilePackagesResponse | undefined) => {
          if (!current) return current;

          return {
            ...current,
            file_packages: current.file_packages.map((filePackage) =>
              filePackage.id === data.file_package.id
                ? data.file_package
                : filePackage,
            ),
          };
        },
      );
    },
  });
}
