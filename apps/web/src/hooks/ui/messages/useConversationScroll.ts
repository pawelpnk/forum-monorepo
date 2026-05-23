import { useCallback, useLayoutEffect, useRef } from 'react';
import type { Message } from '@forum/shared';

type UseConversationScrollParams = {
  conversationId: number | null;
  messages: Message[];
};

type MessageWindow = {
  firstId: number | null;
  lastId: number | null;
  count: number;
};

type ScrollSnapshot = {
  scrollHeight: number;
  scrollTop: number;
};

const nearBottomThreshold = 96;
const emptyMessageWindow: MessageWindow = {
  firstId: null,
  lastId: null,
  count: 0,
};

export function useConversationScroll({
  conversationId,
  messages,
}: UseConversationScrollParams) {
  const messagesRef = useRef<HTMLDivElement | null>(null);
  const wasNearBottomRef = useRef(true);
  const previousConversationIdRef = useRef<number | null>(null);
  const previousMessagesRef = useRef<MessageWindow>(emptyMessageWindow);
  const prependSnapshotRef = useRef<ScrollSnapshot | null>(null);

  const updateNearBottom = useCallback(() => {
    const element = messagesRef.current;
    if (!element) return;

    wasNearBottomRef.current = isNearBottom(element);
  }, []);

  const handleMessagesScroll = useCallback(() => {
    updateNearBottom();
  }, [updateNearBottom]);

  const prepareForOlderMessages = useCallback(() => {
    const element = messagesRef.current;
    if (!element) return;

    prependSnapshotRef.current = {
      scrollHeight: element.scrollHeight,
      scrollTop: element.scrollTop,
    };
  }, []);

  useLayoutEffect(() => {
    const element = messagesRef.current;
    const currentMessages = messageWindowFor(messages);
    const previousMessages = previousMessagesRef.current;
    const conversationChanged =
      previousConversationIdRef.current !== conversationId;

    if (element && currentMessages.count > 0) {
      const prependSnapshot = prependSnapshotRef.current;
      const prependedOlderMessages =
        prependSnapshot !== null &&
        previousMessages.count > 0 &&
        currentMessages.firstId !== previousMessages.firstId &&
        currentMessages.lastId === previousMessages.lastId &&
        currentMessages.count >= previousMessages.count;
      const appendedNewMessages =
        previousMessages.count > 0 &&
        currentMessages.firstId === previousMessages.firstId &&
        currentMessages.lastId !== previousMessages.lastId &&
        currentMessages.count >= previousMessages.count;

      if (prependSnapshot && prependedOlderMessages) {
        element.scrollTop =
          prependSnapshot.scrollTop +
          (element.scrollHeight - prependSnapshot.scrollHeight);
        prependSnapshotRef.current = null;
        updateNearBottom();
      } else if (
        conversationChanged ||
        previousMessages.count === 0 ||
        (appendedNewMessages && wasNearBottomRef.current)
      ) {
        scrollToBottom(element);
        updateNearBottom();
      } else {
        updateNearBottom();
      }
    }

    previousConversationIdRef.current = conversationId;
    previousMessagesRef.current = currentMessages;
  }, [conversationId, messages, updateNearBottom]);

  return {
    messagesRef,
    handleMessagesScroll,
    prepareForOlderMessages,
  };
}

function messageWindowFor(messages: Message[]): MessageWindow {
  if (messages.length === 0) return emptyMessageWindow;

  return {
    firstId: messages[0].id,
    lastId: messages[messages.length - 1].id,
    count: messages.length,
  };
}

function isNearBottom(element: HTMLElement) {
  return (
    element.scrollHeight - element.scrollTop - element.clientHeight <=
    nearBottomThreshold
  );
}

function scrollToBottom(element: HTMLElement) {
  element.scrollTop = Math.max(element.scrollHeight - element.clientHeight, 0);
}
