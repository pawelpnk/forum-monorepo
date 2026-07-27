import { useMemo, useState } from 'react';
import { useAuthAccess } from '../auth/useAuthAccess';
import { RestrictionDialog } from '../moderation/RestrictionDialog';
import {
  clearRestrictionNotice,
  useRestrictionNotice,
} from './restrictionNoticeStore';
import { noticeFromRestriction } from '../../utils/moderation/restrictions';

const ACCOUNT_BANNED_TITLE = 'Account banned';
const ACCOUNT_BANNED_MESSAGE =
  'You cannot access your account while this ban is active.';
const POSTING_RESTRICTED_TITLE = 'Posting restricted';
const POSTING_RESTRICTED_MESSAGE =
  'You can still read, but writing is restricted in selected areas.';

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

  function dismissPostingRestriction() {
    if (!postingRestriction) return;

    setDismissedPostingRestrictionIds((restrictionIds) => [
      ...restrictionIds,
      postingRestriction.id,
    ]);
  }

  if (loginNotice) {
    return (
      <RestrictionDialog
        notice={loginNotice}
        title={ACCOUNT_BANNED_TITLE}
        message={ACCOUNT_BANNED_MESSAGE}
        onClose={clearRestrictionNotice}
      />
    );
  }

  if (!isAuthenticated || !postingRestriction) return null;

  return (
    <RestrictionDialog
      notice={noticeFromRestriction(postingRestriction)}
      title={POSTING_RESTRICTED_TITLE}
      message={POSTING_RESTRICTED_MESSAGE}
      onClose={dismissPostingRestriction}
    />
  );
}
