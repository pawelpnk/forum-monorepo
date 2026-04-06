import {
  refreshSession,
  type RefreshResponse,
  type ApiError,
} from '@forum/shared';
import { useMutation } from '@tanstack/react-query';
import { api } from '../../../app/api';
import { useAuth } from '../../../ui/auth/useAuth';

export function useRefreshSession() {
  const { setSession, clearSession } = useAuth();

  return useMutation<RefreshResponse, ApiError, void>({
    mutationFn: async () => refreshSession(api),
    onSuccess: (data) => {
      setSession({
        accessToken: data.access_token,
        user: data.user,
      });
    },
    onError: () => {
      clearSession();
    },
  });
}
