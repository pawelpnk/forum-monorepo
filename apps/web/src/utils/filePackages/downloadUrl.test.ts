import { describe, expect, it } from 'vitest';
import { toAbsoluteDownloadUrl } from './downloadUrl';

describe('toAbsoluteDownloadUrl', () => {
  it('preserves absolute URLs', () => {
    expect(
      toAbsoluteDownloadUrl(
        'https://forum.example.test/api/file_packages/token/download',
      ),
    ).toBe('https://forum.example.test/api/file_packages/token/download');
  });

  it('adds the API prefix and current origin to backend paths', () => {
    expect(toAbsoluteDownloadUrl('/file_packages/token/download')).toBe(
      `${window.location.origin}/api/file_packages/token/download`,
    );
  });

  it('does not duplicate an existing API prefix', () => {
    expect(toAbsoluteDownloadUrl('/api/file_packages/token/download')).toBe(
      `${window.location.origin}/api/file_packages/token/download`,
    );
  });
});
