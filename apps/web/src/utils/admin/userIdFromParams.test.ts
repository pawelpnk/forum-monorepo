import { describe, expect, it } from 'vitest';
import { userIdFromParams } from './userIdFromParams';

describe('userIdFromParams', () => {
  it('returns a valid positive integer', () => {
    expect(userIdFromParams({ userId: '42' })).toBe(42);
  });

  it('returns null for a missing param', () => {
    expect(userIdFromParams({})).toBeNull();
  });

  it('returns null for a non-number param', () => {
    expect(userIdFromParams({ userId: 'abc' })).toBeNull();
  });

  it('returns null for zero or negative params', () => {
    expect(userIdFromParams({ userId: '0' })).toBeNull();
    expect(userIdFromParams({ userId: '-1' })).toBeNull();
  });
});
