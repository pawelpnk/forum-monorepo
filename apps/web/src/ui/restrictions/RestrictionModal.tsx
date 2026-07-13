import { useMemo, useState } from 'react';
import { useAuthAccess } from '../auth/useAuthAccess';
import { RestrictionDialog } from '../moderation/RestrictionDialog';
import {
  clearRestrictionNotice,
  useRestrictionNotice,
} from './restrictionNoticeStore';
import { noticeFromRestriction } from '../../utils/moderation/restrictions';

export function RestrictionModal() {
  const { user, isAuthenticated } = useAuthAccess();
  const loginNotice = useRestrictionNotice();
  const [dismissedPostingRestrictionIds, setDismissedPostingRestrictionIds] =
    useState<number[]>([]);

  const postingRestriction = useMemo(
    () =>
      user?.restriction_status?.posting_bans.find(
        (restriction) =>
          !dismissedPostingRestrictionIds.includes(restriction.id),
      ) ?? null,
    [dismissedPostingRestrictionIds, user?.restriction_status?.posting_bans],
  );

  if (loginNotice) {
    return (
      <RestrictionDialog
        notice={loginNotice}
        title="Account banned"
        message="You cannot access your account while this ban is active."
        onClose={clearRestrictionNotice}
      />
    );
  }

  if (!isAuthenticated || !postingRestriction) return null;

  return (
    <RestrictionDialog
      notice={noticeFromRestriction(postingRestriction)}
      title="Posting restricted"
      message="You can still read, but writing is restricted in selected areas."
      onClose={() =>
        setDismissedPostingRestrictionIds((restrictionIds) => [
          ...restrictionIds,
          postingRestriction.id,
        ])
      }
    />
  );
}
