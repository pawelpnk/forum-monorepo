import type {
  PostingRestrictionArea,
  RestrictionKind,
  UserRestriction,
} from '@forum/shared';

export type RestrictionNotice = {
  kind: RestrictionKind;
  reason: string | null;
  expires_at: string | null;
  permanent: boolean;
  blocked_areas: PostingRestrictionArea[];
};

const areaLabels: Record<PostingRestrictionArea, string> = {
  forum: 'Forum',
  lounge: 'Lounge',
  messaging: 'Messaging',
};

export function formatRestrictionArea(area: PostingRestrictionArea) {
  return areaLabels[area];
}

export function formatRestrictionAreas(areas: PostingRestrictionArea[]) {
  if (areas.length === 0) return 'All account access';

  return areas.map(formatRestrictionArea).join(', ');
}

export function formatRestrictionExpiration(notice: RestrictionNotice) {
  if (notice.permanent || !notice.expires_at) return 'Permanent';

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(notice.expires_at));
}

export function noticeFromRestriction(
  restriction: UserRestriction,
): RestrictionNotice {
  return {
    kind: restriction.kind,
    reason: restriction.reason,
    expires_at: restriction.expires_at,
    permanent: restriction.permanent,
    blocked_areas: restriction.blocked_areas,
  };
}
