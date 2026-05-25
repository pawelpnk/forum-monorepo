import { deleteAvatar, type ApiError, type MeResponse } from '@forum/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';
import { useAuth } from '../../../ui/auth/useAuth';

export function useDeleteAvatar() {
  const queryClient = useQueryClient();
  const { setUser } = useAuth();

  return useMutation<MeResponse, ApiError>({
    mutationFn: () => deleteAvatar(api),
    onSuccess: (data) => {
      setUser(data.user);
      queryClient.setQueryData(['me'], data);
    },
  });
}
