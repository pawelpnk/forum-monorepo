import { describe, expect, it } from 'vitest';
import { pageFromSearch } from './pageFromSearch';

describe('pageFromSearch', () => {
  it('returns page from URL search string', () => {
    expect(pageFromSearch('?page=3')).toBe(3);
  });

  it('returns page from router search object', () => {
    expect(pageFromSearch({ page: '4' })).toBe(4);
  });

  it('returns first page when missing', () => {
    expect(pageFromSearch('')).toBe(1);
  });

  it('returns first page for invalid values', () => {
    expect(pageFromSearch({ page: 'abc' })).toBe(1);
    expect(pageFromSearch({ page: 'Infinity' })).toBe(1);
    expect(pageFromSearch({ page: '-1' })).toBe(1);
  });
});
