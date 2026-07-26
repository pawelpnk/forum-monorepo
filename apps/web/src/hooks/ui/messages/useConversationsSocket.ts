import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { getAccessToken } from '../../../app/auth/authSession';
import { useAuthAccess } from '../../../ui/auth/useAuthAccess';
import {
  SUBSCRIBE_COMMAND,
  UNSUBSCRIBE_COMMAND,
  actionCableCommand,
  actionCableUrl,
} from '../../../utils/messages/actionCable';
import {
  currentUserConversationsCableIdentifier,
  parseCurrentUserConversationsCableEnvelope,
} from '../../../utils/messages/currentUserConversationsSocketEvents';
import { updateConversationsSocketCache } from '../../queries/messages/conversationsSocketCache';

export function useConversationsSocket() {
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuthAccess();
  const accessToken = getAccessToken();

  useEffect(() => {
    if (!isAuthenticated || !accessToken) return undefined;

    const socket = new WebSocket(actionCableUrl(accessToken));
    const identifier = currentUserConversationsCableIdentifier();

    socket.addEventListener('open', () => {
      socket.send(actionCableCommand(SUBSCRIBE_COMMAND, identifier));
    });

    socket.addEventListener('message', (event: MessageEvent<string>) => {
      const envelope = parseCurrentUserConversationsCableEnvelope(event.data);
      if (!envelope?.message) return;

      updateConversationsSocketCache(
        queryClient,
        envelope.message.conversation,
      );
    });

    return () => {
      if (socket.readyState === WebSocket.OPEN) {
        socket.send(actionCableCommand(UNSUBSCRIBE_COMMAND, identifier));
      }

      socket.close();
    };
  }, [accessToken, isAuthenticated, queryClient]);
}
