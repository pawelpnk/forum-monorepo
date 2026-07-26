import type { Message } from '@forum/shared';

export type MessageWindow = {
  firstId: number | null;
  lastId: number | null;
  count: number;
};

export type ScrollSnapshot = {
  scrollHeight: number;
  scrollTop: number;
};

const NEAR_BOTTOM_THRESHOLD = 96;

export const EMPTY_MESSAGE_WINDOW: MessageWindow = {
  firstId: null,
  lastId: null,
  count: 0,
};

export function messageWindowFor(messages: Message[]): MessageWindow {
  if (messages.length === 0) return EMPTY_MESSAGE_WINDOW;

  return {
    firstId: messages[0].id,
    lastId: messages[messages.length - 1].id,
    count: messages.length,
  };
}

export function isNearBottom(element: HTMLElement) {
  return (
    element.scrollHeight - element.scrollTop - element.clientHeight <=
    NEAR_BOTTOM_THRESHOLD
  );
}

export function scrollTo(element: HTMLElement, scrollTop: number) {
  element.scrollTop = Math.max(scrollTop, 0);
}

export function scrollToBottom(element: HTMLElement) {
  scrollTo(element, element.scrollHeight - element.clientHeight);
}
