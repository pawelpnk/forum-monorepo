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
const maxInitialScrollAttempts = 120;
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
  const pendingInitialScrollRef = useRef(false);
  const pendingInitialScrollFrameRef = useRef<number | null>(null);
  const pendingMediaScrollFrameRef = useRef<number | null>(null);
  const initialScrollAttemptsRef = useRef(0);
  const wasNearBottomRef = useRef(true);
  const previousConversationIdRef = useRef<number | null>(null);
  const previousMessagesRef = useRef<MessageWindow>(emptyMessageWindow);
  const prependSnapshotRef = useRef<ScrollSnapshot | null>(null);
  const messageCountRef = useRef(messages.length);

  const updateNearBottom = useCallback(() => {
    const element = messagesRef.current;
    if (!element) return;

    wasNearBottomRef.current = isNearBottom(element);
  }, []);

  const cancelInitialScrollFrame = useCallback(() => {
    if (pendingInitialScrollFrameRef.current === null) return;

    cancelAnimationFrame(pendingInitialScrollFrameRef.current);
    pendingInitialScrollFrameRef.current = null;
  }, []);

  const cancelMediaScrollFrame = useCallback(() => {
    if (pendingMediaScrollFrameRef.current === null) return;

    cancelAnimationFrame(pendingMediaScrollFrameRef.current);
    pendingMediaScrollFrameRef.current = null;
  }, []);

  const stopInitialScroll = useCallback(() => {
    cancelInitialScrollFrame();
    pendingInitialScrollRef.current = false;
    initialScrollAttemptsRef.current = 0;
  }, [cancelInitialScrollFrame]);

  const tryCompleteInitialScroll = useCallback(() => {
    const element = messagesRef.current;
    if (!element || messageCountRef.current === 0) return false;

    scrollToBottom(element);

    if (element.clientHeight <= 0 || !isNearBottom(element)) {
      return false;
    }

    pendingInitialScrollRef.current = false;
    initialScrollAttemptsRef.current = 0;
    wasNearBottomRef.current = true;
    return true;
  }, []);

  const startInitialScroll = useCallback(() => {
    if (!pendingInitialScrollRef.current) return;
    if (pendingInitialScrollFrameRef.current !== null) return;
    if (!messagesRef.current || messageCountRef.current === 0) return;

    function runInitialScroll() {
      pendingInitialScrollFrameRef.current = null;

      if (!pendingInitialScrollRef.current) return;
      if (!messagesRef.current) return;
      if (messageCountRef.current === 0) return;
      if (tryCompleteInitialScroll()) return;

      initialScrollAttemptsRef.current += 1;
      if (initialScrollAttemptsRef.current >= maxInitialScrollAttempts) {
        stopInitialScroll();
        updateNearBottom();
        return;
      }

      pendingInitialScrollFrameRef.current =
        requestAnimationFrame(runInitialScroll);
    }

    runInitialScroll();
  }, [stopInitialScroll, tryCompleteInitialScroll, updateNearBottom]);

  const handleMessagesScroll = useCallback(() => {
    if (pendingInitialScrollRef.current) return;

    updateNearBottom();
  }, [updateNearBottom]);

  const prepareForOlderMessages = useCallback(() => {
    const element = messagesRef.current;
    if (!element) return;

    stopInitialScroll();
    prependSnapshotRef.current = {
      scrollHeight: element.scrollHeight,
      scrollTop: element.scrollTop,
    };
  }, [stopInitialScroll]);

  const handleMediaLoad = useCallback(() => {
    cancelMediaScrollFrame();

    pendingMediaScrollFrameRef.current = requestAnimationFrame(() => {
      pendingMediaScrollFrameRef.current = null;

      const element = messagesRef.current;
      if (!element) return;

      if (pendingInitialScrollRef.current) {
        startInitialScroll();
        return;
      }

      if (prependSnapshotRef.current) {
        updateNearBottom();
        return;
      }

      if (wasNearBottomRef.current) {
        scrollToBottom(element);
      }

      updateNearBottom();
    });
  }, [cancelMediaScrollFrame, startInitialScroll, updateNearBottom]);

  useLayoutEffect(() => {
    messageCountRef.current = messages.length;
  });

  useLayoutEffect(() => {
    const element = messagesRef.current;
    const currentMessages = messageWindowFor(messages);
    const previousMessages = previousMessagesRef.current;
    const conversationChanged =
      previousConversationIdRef.current !== conversationId;
    const newestMessage = messages[messages.length - 1] ?? null;

    if (conversationChanged) {
      cancelInitialScrollFrame();
      cancelMediaScrollFrame();
      pendingInitialScrollRef.current = conversationId !== null;
      initialScrollAttemptsRef.current = 0;
      wasNearBottomRef.current = true;
      prependSnapshotRef.current = null;
    }

    if (element && currentMessages.count > 0) {
      const prependSnapshot = prependSnapshotRef.current;
      const prependedOlderMessages =
        !conversationChanged &&
        prependSnapshot !== null &&
        previousMessages.count > 0 &&
        currentMessages.firstId !== previousMessages.firstId &&
        currentMessages.lastId === previousMessages.lastId &&
        currentMessages.count >= previousMessages.count;
      const appendedLatestMessages =
        !conversationChanged &&
        previousMessages.count > 0 &&
        previousMessages.lastId !== null &&
        currentMessages.lastId !== null &&
        currentMessages.lastId > previousMessages.lastId;
      const shouldFollowAppendedMessages =
        appendedLatestMessages &&
        (wasNearBottomRef.current || newestMessage?.mine === true);

      if (prependSnapshot && prependedOlderMessages) {
        scrollTo(
          element,
          prependSnapshot.scrollTop +
            (element.scrollHeight - prependSnapshot.scrollHeight),
        );
        prependSnapshotRef.current = null;
        updateNearBottom();
      } else if (pendingInitialScrollRef.current) {
        startInitialScroll();
      } else if (shouldFollowAppendedMessages) {
        scrollToBottom(element);
        updateNearBottom();
      } else {
        prependSnapshotRef.current = null;
        updateNearBottom();
      }
    } else if (pendingInitialScrollRef.current && currentMessages.count > 0) {
      startInitialScroll();
    }

    previousConversationIdRef.current = conversationId;
    previousMessagesRef.current = currentMessages;
  }, [
    cancelInitialScrollFrame,
    cancelMediaScrollFrame,
    conversationId,
    messages,
    startInitialScroll,
    updateNearBottom,
  ]);

  useLayoutEffect(() => {
    if (pendingInitialScrollRef.current && messageCountRef.current > 0) {
      startInitialScroll();
    }
  });

  useLayoutEffect(
    () => () => {
      cancelInitialScrollFrame();
      cancelMediaScrollFrame();
    },
    [cancelInitialScrollFrame, cancelMediaScrollFrame],
  );

  return {
    messagesRef,
    handleMessagesScroll,
    handleMediaLoad,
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

function scrollTo(element: HTMLElement, scrollTop: number) {
  element.scrollTop = Math.max(scrollTop, 0);
}

function scrollToBottom(element: HTMLElement) {
  scrollTo(element, element.scrollHeight - element.clientHeight);
}
