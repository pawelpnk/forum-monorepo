import { act, renderHook } from '@testing-library/react';
import type { Message } from '@forum/shared';
import { describe, expect, it } from 'vitest';
import { useConversationScroll } from './useConversationScroll';

type HookProps = {
  conversationId: number | null;
  messages: Message[];
};

type ScrollGeometry = {
  scrollHeight: number;
  clientHeight: number;
  scrollTop?: number;
};

describe('useConversationScroll', () => {
  it('scrolls to the latest message when opening a conversation', () => {
    const { result, rerender } = renderConversationScrollHook();
    const element = createScrollElement({
      scrollHeight: 1_000,
      clientHeight: 400,
    });
    result.current.messagesRef.current = element;

    rerender({ conversationId: 3, messages: buildMessages([1, 2, 3]) });

    expect(element.scrollTop).toBe(600);
  });

  it('auto-scrolls to new messages when the user is near the bottom', () => {
    const { result, rerender } = renderConversationScrollHook();
    const element = createScrollElement({
      scrollHeight: 1_000,
      clientHeight: 400,
    });
    result.current.messagesRef.current = element;

    rerender({ conversationId: 3, messages: buildMessages([1, 2, 3]) });
    element.scrollTop = 560;
    act(() => result.current.handleMessagesScroll());
    setScrollGeometry(element, { scrollHeight: 1_200, clientHeight: 400 });

    rerender({ conversationId: 3, messages: buildMessages([1, 2, 3, 4]) });

    expect(element.scrollTop).toBe(800);
  });

  it('does not force-scroll new messages while the user is reading older messages', () => {
    const { result, rerender } = renderConversationScrollHook();
    const element = createScrollElement({
      scrollHeight: 1_000,
      clientHeight: 400,
    });
    result.current.messagesRef.current = element;

    rerender({ conversationId: 3, messages: buildMessages([1, 2, 3]) });
    element.scrollTop = 120;
    act(() => result.current.handleMessagesScroll());
    setScrollGeometry(element, { scrollHeight: 1_200, clientHeight: 400 });

    rerender({ conversationId: 3, messages: buildMessages([1, 2, 3, 4]) });

    expect(element.scrollTop).toBe(120);
  });

  it('preserves the viewport when older messages are prepended', () => {
    const { result, rerender } = renderConversationScrollHook();
    const element = createScrollElement({
      scrollHeight: 1_000,
      clientHeight: 400,
    });
    result.current.messagesRef.current = element;

    rerender({ conversationId: 3, messages: buildMessages([10, 11, 12]) });
    element.scrollTop = 240;
    act(() => result.current.prepareForOlderMessages());
    setScrollGeometry(element, { scrollHeight: 1_300, clientHeight: 400 });

    rerender({
      conversationId: 3,
      messages: buildMessages([1, 2, 10, 11, 12]),
    });

    expect(element.scrollTop).toBe(540);
  });

  it('scrolls to the latest message when switching conversations', () => {
    const { result, rerender } = renderConversationScrollHook();
    const element = createScrollElement({
      scrollHeight: 1_000,
      clientHeight: 400,
    });
    result.current.messagesRef.current = element;

    rerender({ conversationId: 3, messages: buildMessages([1, 2, 3]) });
    element.scrollTop = 0;
    setScrollGeometry(element, { scrollHeight: 900, clientHeight: 400 });

    rerender({ conversationId: 4, messages: buildMessages([20, 21]) });

    expect(element.scrollTop).toBe(500);
  });
});

function renderConversationScrollHook() {
  return renderHook(
    ({ conversationId, messages }: HookProps) =>
      useConversationScroll({ conversationId, messages }),
    {
      initialProps: {
        conversationId: 3,
        messages: [],
      },
    },
  );
}

function createScrollElement(geometry: ScrollGeometry) {
  const element = document.createElement('div');
  setScrollGeometry(element, geometry);

  return element;
}

function setScrollGeometry(element: HTMLElement, geometry: ScrollGeometry) {
  Object.defineProperty(element, 'scrollHeight', {
    configurable: true,
    value: geometry.scrollHeight,
  });
  Object.defineProperty(element, 'clientHeight', {
    configurable: true,
    value: geometry.clientHeight,
  });

  if (geometry.scrollTop !== undefined) {
    element.scrollTop = geometry.scrollTop;
  }
}

function buildMessages(ids: number[]): Message[] {
  return ids.map((id) => ({
    id,
    conversation_id: 3,
    body: `Message ${id}`,
    author: {
      id: 2,
      username: 'bob',
      role: 'member',
    },
    created_at: '2026-05-17T10:00:00Z',
    mine: false,
    heart_count: 0,
    hearted_by_current_user: false,
    read_by: [],
    unread_by: [],
  }));
}
