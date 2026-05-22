import { describe, expect, it } from 'vitest';
import { conversationIdFromParams } from './conversationIdFromParams';

describe('conversationIdFromParams', () => {
  it('returns null for a missing conversationId param', () => {
    expect(conversationIdFromParams({})).toBeNull();
  });

  it('returns null for a non-number conversationId param', () => {
    expect(conversationIdFromParams({ conversationId: 'chat' })).toBeNull();
  });

  it('returns a number for a valid conversationId param', () => {
    expect(conversationIdFromParams({ conversationId: '42' })).toBe(42);
  });

  it('returns null for non-finite values', () => {
    expect(conversationIdFromParams({ conversationId: 'Infinity' })).toBeNull();
    expect(conversationIdFromParams({ conversationId: 'NaN' })).toBeNull();
  });
});
