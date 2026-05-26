import {
  deleteAdminReportable,
  type ApiError,
  type ReportResponse,
} from '@forum/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';

type Variables = {
  reportId: number;
  resolutionNote: string;
};

export function useDeleteAdminReportable() {
  const queryClient = useQueryClient();

  return useMutation<ReportResponse, ApiError, Variables>({
    mutationFn: ({ reportId, resolutionNote }) =>
      deleteAdminReportable(api, reportId, resolutionNote),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'reports'] });
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      queryClient.invalidateQueries({ queryKey: ['lounge'] });
    },
  });
}
