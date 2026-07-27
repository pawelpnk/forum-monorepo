import type { ReportableType } from '@forum/shared';

export function reportableLabel(type: ReportableType) {
  if (type === 'Post') return 'forum post';
  if (type === 'LoungePost') return 'lounge post';

  return 'lounge reply';
}
