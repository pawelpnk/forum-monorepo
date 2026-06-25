import { describe, expect, it } from 'vitest';
import type { DemoEmail } from '@forum/shared';
import { getSelectedDemoEmail } from './getSelectedDemoEmail';

const listEmail = {
  id: 1,
  subject: 'List email',
} as DemoEmail;

const selectedEmail = {
  id: 1,
  subject: 'Selected email',
} as DemoEmail;

describe('getSelectedDemoEmail', () => {
  it('returns null when selectedEmailId is null', () => {
    expect(
      getSelectedDemoEmail({
        selectedEmailId: null,
        selectedEmail,
        emails: [listEmail],
      }),
    ).toBeNull();
  });

  it('prefers selectedEmail over list fallback', () => {
    expect(
      getSelectedDemoEmail({
        selectedEmailId: 1,
        selectedEmail,
        emails: [listEmail],
      }),
    ).toBe(selectedEmail);
  });

  it('finds email from emails by selectedEmailId', () => {
    expect(
      getSelectedDemoEmail({
        selectedEmailId: 1,
        emails: [listEmail],
      }),
    ).toBe(listEmail);
  });

  it('returns null when selected email is not found', () => {
    expect(
      getSelectedDemoEmail({
        selectedEmailId: 2,
        emails: [listEmail],
      }),
    ).toBeNull();
  });

  it('works when emails is undefined', () => {
    expect(
      getSelectedDemoEmail({
        selectedEmailId: 1,
      }),
    ).toBeNull();
  });
});
