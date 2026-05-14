import { beforeEach, describe, expect, it } from 'vitest';
import {
  formatSearchResultDate,
  getInitialSearchQueryFromUrl,
  readableSearchResultType,
  updateSearchQueryParam,
} from './search';

describe('search helpers', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/search');
  });

  it('returns readable label for known search result type', () => {
    expect(readableSearchResultType('forum_post')).toBe('Forum post');
  });

  it('returns original type for unknown search result type', () => {
    expect(readableSearchResultType('custom_type')).toBe('custom_type');
  });

  it('formats search result date as non-empty text', () => {
    expect(formatSearchResultDate('2026-05-10T12:00:00Z')).not.toHaveLength(0);
  });

  it('sets q search param for non-empty query', () => {
    updateSearchQueryParam('rails');

    expect(new URLSearchParams(window.location.search).get('q')).toBe('rails');
  });

  it('removes q search param for blank query', () => {
    window.history.replaceState(null, '', '/search?q=rails&scope=all');

    updateSearchQueryParam('   ');

    expect(new URLSearchParams(window.location.search).get('q')).toBeNull();
  });

  it('reads q search param from current URL', () => {
    window.history.replaceState(null, '', '/search?q=lounge');

    expect(getInitialSearchQueryFromUrl()).toBe('lounge');
  });
});
