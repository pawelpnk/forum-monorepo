import { useSyncExternalStore } from 'react';
import type {
  ApiError,
  PostingRestrictionArea,
  RestrictionKind,
} from '@forum/shared';

export type RestrictionNotice = {
  kind: RestrictionKind;
  reason: string | null;
  expires_at: string | null;
  permanent: boolean;
  blocked_areas: PostingRestrictionArea[];
};

type Listener = () => void;

let notice: RestrictionNotice | null = null;

const listeners = new Set<Listener>();

export function subscribeRestrictionNotice(listener: Listener) {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

export function getRestrictionNoticeSnapshot() {
  return notice;
}

export function setRestrictionNotice(nextNotice: RestrictionNotice | null) {
  notice = nextNotice;
  listeners.forEach((listener) => listener());
}

export function clearRestrictionNotice() {
  setRestrictionNotice(null);
}

export function setRestrictionNoticeFromError(error: ApiError) {
  if (!isRestrictionError(error)) return;

  setRestrictionNotice({
    kind: error.error.details.kind,
    reason: error.error.details.reason,
    expires_at: error.error.details.expires_at,
    permanent: error.error.details.permanent,
    blocked_areas: error.error.details.blocked_areas ?? [],
  });
}

export function useRestrictionNotice() {
  return useSyncExternalStore(
    subscribeRestrictionNotice,
    getRestrictionNoticeSnapshot,
    getRestrictionNoticeSnapshot,
  );
}

function isRestrictionError(error: ApiError): error is ApiError & {
  error: {
    details: {
      kind: RestrictionKind;
      reason: string | null;
      expires_at: string | null;
      permanent: boolean;
      blocked_areas?: PostingRestrictionArea[];
    };
  };
} {
  const details = error.error.details;

  return (
    (error.error.code === 'account_banned' ||
      error.error.code === 'posting_restricted') &&
    (details.kind === 'login_ban' || details.kind === 'posting_ban') &&
    (typeof details.reason === 'string' || details.reason === null) &&
    (typeof details.expires_at === 'string' || details.expires_at === null) &&
    typeof details.permanent === 'boolean'
  );
}
