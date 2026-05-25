import { describe, expect, it } from 'vitest';
import { userRestriction } from '../../hooks/queries/admin/adminHookTestFixtures';
import {
  formatRestrictionArea,
  formatRestrictionAreas,
  formatRestrictionExpiration,
  noticeFromRestriction,
  type RestrictionNotice,
} from './restrictions';

const notice: RestrictionNotice = {
  kind: 'posting_ban',
  reason: 'Spam',
  expires_at: '2026-05-24T10:00:00.000Z',
  permanent: false,
  blocked_areas: ['forum', 'messaging'],
};

describe('moderation restriction utils', () => {
  describe('formatRestrictionArea', () => {
    it('formats posting area labels', () => {
      expect(formatRestrictionArea('forum')).toBe('Forum');
      expect(formatRestrictionArea('lounge')).toBe('Lounge');
      expect(formatRestrictionArea('messaging')).toBe('Messaging');
    });
  });

  describe('formatRestrictionAreas', () => {
    it('formats selected posting areas', () => {
      expect(formatRestrictionAreas(['forum', 'messaging'])).toBe(
        'Forum, Messaging',
      );
    });

    it('formats empty areas as account access', () => {
      expect(formatRestrictionAreas([])).toBe('All account access');
    });
  });

  describe('formatRestrictionExpiration', () => {
    it('formats permanent restrictions', () => {
      expect(
        formatRestrictionExpiration({
          ...notice,
          permanent: true,
          expires_at: '2026-05-24T10:00:00.000Z',
        }),
      ).toBe('Permanent');
    });

    it('formats null expires_at as permanent', () => {
      expect(
        formatRestrictionExpiration({
          ...notice,
          expires_at: null,
        }),
      ).toBe('Permanent');
    });

    it('formats finite date and time', () => {
      expect(formatRestrictionExpiration(notice)).toBe(
        new Intl.DateTimeFormat(undefined, {
          dateStyle: 'medium',
          timeStyle: 'short',
        }).format(new Date('2026-05-24T10:00:00.000Z')),
      );
    });
  });

  describe('noticeFromRestriction', () => {
    it('maps restriction fields to a notice', () => {
      expect(noticeFromRestriction(userRestriction)).toEqual({
        kind: userRestriction.kind,
        reason: userRestriction.reason,
        expires_at: userRestriction.expires_at,
        permanent: userRestriction.permanent,
        blocked_areas: userRestriction.blocked_areas,
      });
    });
  });
});
