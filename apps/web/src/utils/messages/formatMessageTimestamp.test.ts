import { describe, expect, it } from 'vitest';
import { formatMessageTimestamp } from './formatMessageTimestamp';

describe('formatMessageTimestamp', () => {
  it('shows time only for messages from today', () => {
    expect(
      formatMessageTimestamp(
        '2026-05-17T14:30:00Z',
        new Date('2026-05-17T16:00:00Z'),
        'en-US',
      ),
    ).toMatch(/\d{1,2}:30/);
  });

  it('shows date and time for older messages', () => {
    expect(
      formatMessageTimestamp(
        '2026-05-16T14:30:00Z',
        new Date('2026-05-17T16:00:00Z'),
        'en-US',
      ),
    ).toContain('May 16');
  });
});
