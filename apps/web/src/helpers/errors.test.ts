import { describe, expect, it } from 'vitest';
import { toUiError } from './errors';

describe('toUiError', () => {
  it('maps forbidden ApiError to Forbidden title and backend message', () => {
    expect(
      toUiError({
        error: {
          code: 'forbidden',
          message: 'You cannot edit this post',
          details: {},
        },
      }),
    ).toEqual({
      title: 'Forbidden',
      message: 'You cannot edit this post',
      code: 'forbidden',
      details: {},
    });
  });

  it('maps search unavailable ApiError to Search unavailable title and backend message', () => {
    expect(
      toUiError({
        error: {
          code: 'search_unavailable',
          message: 'Search is temporarily unavailable',
          details: {},
        },
      }),
    ).toEqual({
      title: 'Search unavailable',
      message: 'Search is temporarily unavailable',
      code: 'search_unavailable',
      details: {},
    });
  });
});
