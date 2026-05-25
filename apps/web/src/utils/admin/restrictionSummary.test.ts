import { describe, expect, it } from 'vitest';
import { userRestriction } from '../../hooks/queries/admin/adminHookTestFixtures';
import { restrictionSummary } from './restrictionSummary';

describe('restrictionSummary', () => {
  it('summarizes an active permanent restriction', () => {
    const summary = restrictionSummary({
      ...userRestriction,
      active: true,
      permanent: true,
      expires_at: null,
      blocked_areas: [],
    });

    expect(summary).toBe('active · permanent');
  });

  it('summarizes an inactive finite restriction', () => {
    const summary = restrictionSummary({
      ...userRestriction,
      active: false,
      permanent: false,
      expires_at: '2026-05-24T10:00:00.000Z',
      blocked_areas: [],
    });

    expect(summary).toContain('inactive · until');
  });

  it('includes posting restriction blocked areas', () => {
    const summary = restrictionSummary({
      ...userRestriction,
      blocked_areas: ['forum', 'messaging'],
    });

    expect(summary).toContain('· forum, messaging');
  });

  it('omits areas for a login ban without blocked areas', () => {
    const summary = restrictionSummary({
      ...userRestriction,
      kind: 'login_ban',
      blocked_areas: [],
    });

    expect(summary).not.toContain('forum');
  });

  it('does not throw when expires_at is null on a finite restriction', () => {
    expect(() =>
      restrictionSummary({
        ...userRestriction,
        permanent: false,
        expires_at: null,
      }),
    ).not.toThrow();
  });
});
