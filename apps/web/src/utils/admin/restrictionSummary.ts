import type { UserRestriction } from '@forum/shared';

export function restrictionSummary(restriction: UserRestriction) {
  const status = restriction.active ? 'active' : 'inactive';
  const expiration = restriction.permanent
    ? 'permanent'
    : `until ${new Date(restriction.expires_at ?? '').toLocaleString()}`;
  const blockedAreas =
    restriction.blocked_areas.length > 0
      ? ` · ${restriction.blocked_areas.join(', ')}`
      : '';

  return `${status} · ${expiration}${blockedAreas}`;
}
