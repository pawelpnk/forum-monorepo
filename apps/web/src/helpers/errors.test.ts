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
});
