import {
  uploadAvatar,
  type ApiError,
  type MeResponse,
  type UploadAvatarCrop,
} from '@forum/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';
import { useAuth } from '../../../ui/auth/useAuth';

type Variables = {
  file: File;
  crop?: UploadAvatarCrop;
};

export function useUploadAvatar() {
  const queryClient = useQueryClient();
  const { setUser } = useAuth();

  return useMutation<MeResponse, ApiError, Variables>({
    mutationFn: ({ file, crop }) => uploadAvatar(api, file, crop),
    onSuccess: (data) => {
      setUser(data.user);
      queryClient.setQueryData(['me'], data);
    },
  });
}
