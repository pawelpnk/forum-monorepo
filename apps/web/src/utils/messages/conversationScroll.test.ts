import type { Message } from '@forum/shared';
import { describe, expect, it } from 'vitest';
import {
  EMPTY_MESSAGE_WINDOW,
  isNearBottom,
  messageWindowFor,
  scrollTo,
  scrollToBottom,
} from './conversationScroll';

type ScrollGeometry = {
  scrollHeight: number;
  clientHeight: number;
  scrollTop?: number;
};

describe('conversationScroll', () => {
  it('returns an empty message window for no messages', () => {
    expect(messageWindowFor([])).toEqual(EMPTY_MESSAGE_WINDOW);
  });

  it('returns first id, last id, and count for messages', () => {
    expect(messageWindowFor([messageWithId(4), messageWithId(7)])).toEqual({
      firstId: 4,
      lastId: 7,
      count: 2,
    });
  });

  it('detects when a scroll element is near the bottom threshold', () => {
    const element = createScrollElement({
      scrollHeight: 1_000,
      clientHeight: 400,
      scrollTop: 504,
    });

    expect(isNearBottom(element)).toBe(true);

    element.scrollTop = 503;

    expect(isNearBottom(element)).toBe(false);
  });

  it('clamps negative scroll positions to zero', () => {
    const element = createScrollElement({
      scrollHeight: 1_000,
      clientHeight: 400,
      scrollTop: 200,
    });

    scrollTo(element, -20);

    expect(element.scrollTop).toBe(0);
  });

  it('scrolls to the bottom of the element', () => {
    const element = createScrollElement({
      scrollHeight: 1_000,
      clientHeight: 400,
    });

    scrollToBottom(element);

    expect(element.scrollTop).toBe(600);
  });
});

function createScrollElement(geometry: ScrollGeometry) {
  const element = document.createElement('div');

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

  return element;
}

function messageWithId(id: number): Message {
  return {
    id,
    conversation_id: 3,
    body: `Message ${id}`,
    author: {
      id: 1,
      username: 'alice',
      role: 'member',
    },
    created_at: '2026-05-17T10:00:00Z',
    mine: true,
    heart_count: 0,
    hearted_by_current_user: false,
    read_by: [],
    unread_by: [],
  };
}
