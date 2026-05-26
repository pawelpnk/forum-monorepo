import {
  createReport,
  type ApiError,
  type CreateReportResponse,
  type ReportableType,
} from '@forum/shared';
import { useMutation } from '@tanstack/react-query';
import { api } from '../../../app/api';

type Variables = {
  reportableType: ReportableType;
  reportableId: number;
  reason: string;
};

export function useCreateReport() {
  return useMutation<CreateReportResponse, ApiError, Variables>({
    mutationFn: ({ reportableType, reportableId, reason }) =>
      createReport(api, reportableType, reportableId, reason),
  });
}
