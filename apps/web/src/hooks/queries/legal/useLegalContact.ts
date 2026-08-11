import { useQuery } from '@tanstack/react-query';
import {
  getLegalContact,
  type ApiError,
  type LegalContact,
} from '@forum/shared';
import { api } from '../../../app/api';

export function useLegalContact() {
  return useQuery<LegalContact, ApiError>({
    queryKey: ['legalContact'],
    queryFn: () => getLegalContact(api),
  });
}
