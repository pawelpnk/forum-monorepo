import { useCallback, useEffect, useRef } from 'react';
import { useMarkSubscriptionSeen } from '../../queries/subscriptions/useMarkSubscriptionSeen';

type Args = {
  isAuthenticated: boolean;
  loungePostId: number;
  repliesExpanded: boolean;
  subscribed: boolean;
};

export function useLoungeSubscriptionSeen({
  isAuthenticated,
  loungePostId,
  repliesExpanded,
  subscribed,
}: Args) {
  const markSubscriptionSeen = useMarkSubscriptionSeen();
  const seenLoungePostIdsRef = useRef<Set<number>>(new Set());

  const markLoungePostSeen = useCallback(
    (loungePostId: number) => {
      if (seenLoungePostIdsRef.current.has(loungePostId)) return;

      seenLoungePostIdsRef.current.add(loungePostId);
      markSubscriptionSeen.mutate({
        subscribableType: 'LoungePost',
        subscribableId: loungePostId,
      });
    },
    [markSubscriptionSeen],
  );

  useEffect(() => {
    if (!isAuthenticated) return;
    if (!repliesExpanded || !subscribed) return;

    markLoungePostSeen(loungePostId);
  }, [
    isAuthenticated,
    loungePostId,
    markLoungePostSeen,
    repliesExpanded,
    subscribed,
  ]);

  return {
    markLoungePostSeen,
  };
}
