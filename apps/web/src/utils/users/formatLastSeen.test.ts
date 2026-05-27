import { describe, expect, it } from 'vitest';
import { formatLastSeen } from './formatLastSeen';

const now = new Date('2026-05-27T12:00:00Z');

describe('formatLastSeen', () => {
  it('formats minutes ago', () => {
    expect(formatLastSeen('2026-05-27T11:55:00Z', now)).toBe(
      'Last seen 5 minutes ago',
    );
  });

  it('formats yesterday', () => {
    expect(formatLastSeen('2026-05-26T10:00:00Z', now)).toBe(
      'Last seen yesterday',
    );
  });

  it('formats older date', () => {
    expect(formatLastSeen('2026-05-20T10:00:00Z', now)).toBe(
      'Last seen May 20, 2026',
    );
  });

  it('formats unknown last seen', () => {
    expect(formatLastSeen(null, now)).toBe('Last seen unknown');
  });
});
