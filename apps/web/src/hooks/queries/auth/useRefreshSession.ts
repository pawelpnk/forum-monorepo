import {
  refreshSession,
  type RefreshResponse,
  type ApiError,
} from '@forum/shared';
import { useMutation } from '@tanstack/react-query';
import { rawApi } from '../../../app/api';
import { useAuth } from '../../../ui/auth/useAuth';
import { setRestrictionNoticeFromError } from '../../../ui/restrictions/restrictionNoticeStore';

export function useRefreshSession() {
  const { setSession, clearSession } = useAuth();

  return useMutation<RefreshResponse, ApiError, void>({
    mutationFn: async () => refreshSession(rawApi),
    onSuccess: (data) => {
      setSession({
        accessToken: data.access_token,
        user: data.user,
      });
    },
    onError: (error) => {
      setRestrictionNoticeFromError(error);
      clearSession();
    },
  });
}
