import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { getAccessToken } from '../../../app/auth/authSession';
import { useAuthAccess } from '../../../ui/auth/useAuthAccess';
import { handleConversationSocketEvent } from '../../queries/messages/conversationSocketCache';
import {
  SUBSCRIBE_COMMAND,
  UNSUBSCRIBE_COMMAND,
  actionCableCommand,
  actionCableUrl,
} from '../../../utils/messages/actionCable';
import {
  conversationCableIdentifier,
  parseCableEnvelope,
} from '../../../utils/messages/conversationSocketEvents';

export function useConversationSocket(conversationId: number | null) {
  const queryClient = useQueryClient();
  const { user, isAuthenticated } = useAuthAccess();
  const currentUserId = user?.id ?? null;
  const accessToken = getAccessToken();

  useEffect(() => {
    if (!conversationId || !isAuthenticated || !accessToken) return undefined;

    const socket = new WebSocket(actionCableUrl(accessToken));
    const identifier = conversationCableIdentifier(conversationId);

    socket.addEventListener('open', () => {
      socket.send(actionCableCommand(SUBSCRIBE_COMMAND, identifier));
    });

    socket.addEventListener('message', (event: MessageEvent<string>) => {
      const envelope = parseCableEnvelope(event.data);
      if (!envelope?.message) return;

      handleConversationSocketEvent(
        envelope.message,
        currentUserId,
        queryClient,
      );
    });

    return () => {
      if (socket.readyState === WebSocket.OPEN) {
        socket.send(actionCableCommand(UNSUBSCRIBE_COMMAND, identifier));
      }

      socket.close();
    };
  }, [
    accessToken,
    conversationId,
    currentUserId,
    isAuthenticated,
    queryClient,
  ]);
}
