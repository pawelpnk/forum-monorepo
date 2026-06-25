import { describe, expect, it } from 'vitest';
import { fileKey } from './fileKey';

describe('fileKey', () => {
  it('combines file name, size, and last modified timestamp', () => {
    const file = new File(['alpha'], 'alpha.txt', {
      type: 'text/plain',
      lastModified: 123,
    });

    expect(fileKey(file)).toBe('alpha.txt:5:123');
  });
});
