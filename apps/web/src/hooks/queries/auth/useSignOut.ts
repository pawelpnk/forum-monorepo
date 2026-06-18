import { signOut, type ApiError } from '@forum/shared';
import { useMutation } from '@tanstack/react-query';
import { rawApi } from '../../../app/api';
import { useAuth } from '../../../ui/auth/useAuth';

export function useSignOut() {
  const { clearSession } = useAuth();

  return useMutation<void, ApiError, void>({
    mutationFn: async () => {
      await signOut(rawApi);
    },
    onSuccess: () => {
      clearSession();
    },
    onError: () => {
      clearSession();
    },
  });
}
