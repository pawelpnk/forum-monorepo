import { describe, expect, it } from 'vitest';
import { getDemoEmailDownloadUrl } from './getDemoEmailDownloadUrl';

describe('getDemoEmailDownloadUrl', () => {
  it('returns URL from a download line', () => {
    expect(getDemoEmailDownloadUrl('Download: https://example.com/file')).toBe(
      'https://example.com/file',
    );
  });

  it('returns URL from an http download line', () => {
    expect(getDemoEmailDownloadUrl('Download: http://example.com/file')).toBe(
      'http://example.com/file',
    );
  });

  it('trims trailing whitespace after URL', () => {
    expect(
      getDemoEmailDownloadUrl('Download: https://example.com/file   '),
    ).toBe('https://example.com/file');
  });

  it('returns undefined for non-download lines', () => {
    expect(getDemoEmailDownloadUrl('Password: secret')).toBeUndefined();
  });

  it('returns undefined for malformed download lines', () => {
    expect(getDemoEmailDownloadUrl('Download:')).toBeUndefined();
  });

  it('returns undefined when URL is not http or https', () => {
    expect(
      getDemoEmailDownloadUrl('Download: ftp://example.com/file'),
    ).toBeUndefined();
  });
});
