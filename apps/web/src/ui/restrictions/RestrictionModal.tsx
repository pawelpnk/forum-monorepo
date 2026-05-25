import { useMemo, useState } from 'react';
import type { PostingRestrictionArea, UserRestriction } from '@forum/shared';
import { useAuth } from '../auth/useAuth';
import { Button } from '../primitives/button/Button';
import {
  clearRestrictionNotice,
  useRestrictionNotice,
  type RestrictionNotice,
} from './restrictionNoticeStore';

const backdropClass =
  'fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 px-4';

const modalClass = `w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl 
  dark:border-zinc-800 dark:bg-zinc-950`;

const titleClass =
  'text-lg font-semibold tracking-tight text-zinc-950 dark:text-zinc-50';

const messageClass = 'mt-2 text-sm text-zinc-600 dark:text-zinc-400';

const metaListClass = 'mt-4 space-y-2 text-sm text-zinc-700 dark:text-zinc-300';

const labelClass = 'font-medium text-zinc-950 dark:text-zinc-100';

const actionsClass = 'mt-6 flex justify-end';

const areaLabels: Record<PostingRestrictionArea, string> = {
  forum: 'Forum',
  lounge: 'Lounge',
  messaging: 'Messaging',
};

export function RestrictionModal() {
  const { user, status } = useAuth();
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

  if (status !== 'authenticated' || !postingRestriction) return null;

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

type RestrictionDialogProps = {
  notice: RestrictionNotice;
  title: string;
  message: string;
  onClose: () => void;
};

function RestrictionDialog({
  notice,
  title,
  message,
  onClose,
}: RestrictionDialogProps) {
  const blockedAreasText =
    notice.blocked_areas.length > 0
      ? notice.blocked_areas.map((area) => areaLabels[area]).join(', ')
      : 'All account access';

  return (
    <div className={backdropClass}>
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="restriction-title"
        className={modalClass}
      >
        <h2 id="restriction-title" className={titleClass}>
          {title}
        </h2>
        <p className={messageClass}>{message}</p>

        <dl className={metaListClass}>
          <div>
            <dt className={labelClass}>Blocked areas</dt>
            <dd>{blockedAreasText}</dd>
          </div>
          <div>
            <dt className={labelClass}>Expires</dt>
            <dd>{expirationText(notice)}</dd>
          </div>
          <div>
            <dt className={labelClass}>Reason</dt>
            <dd>{notice.reason?.trim() || 'No reason provided'}</dd>
          </div>
        </dl>

        <div className={actionsClass}>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </section>
    </div>
  );
}

function noticeFromRestriction(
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

function expirationText(notice: RestrictionNotice) {
  if (notice.permanent || !notice.expires_at) return 'Permanent';

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(notice.expires_at));
}
