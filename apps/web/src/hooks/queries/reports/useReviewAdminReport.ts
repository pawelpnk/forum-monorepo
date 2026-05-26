import {
  reviewAdminReport,
  type ApiError,
  type ReportResponse,
} from '@forum/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';

type Variables = {
  reportId: number;
  resolutionNote: string;
};

export function useReviewAdminReport() {
  const queryClient = useQueryClient();

  return useMutation<ReportResponse, ApiError, Variables>({
    mutationFn: ({ reportId, resolutionNote }) =>
      reviewAdminReport(api, reportId, resolutionNote),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'reports'] });
    },
  });
}
