import { useCallback } from 'react';
import { getMessages } from '@forum/shared';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '../../../app/api';

export function useFetchMessagesPage() {
  const queryClient = useQueryClient();

  return useCallback(
    (conversationId: number, beforeId: number | null) =>
      queryClient.fetchQuery({
        queryKey: ['messages', conversationId, beforeId],
        queryFn: () =>
          getMessages(
            api,
            conversationId,
            beforeId === null ? undefined : { beforeId },
          ),
      }),
    [queryClient],
  );
}
