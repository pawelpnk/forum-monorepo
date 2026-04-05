import { signOut, type ApiError } from '@forum/shared';
import { useMutation } from '@tanstack/react-query';
import { api } from '../../../app/api';
import { useAuth } from '../../../app/auth/AuthContext';

export function useSignOut() {
  const { clearSession } = useAuth();

  return useMutation<void, ApiError, void>({
    mutationFn: async () => {
      await signOut(api);
    },
    onSuccess: () => {
      clearSession();
    },
    onError: () => {
      clearSession();
    },
  });
}
