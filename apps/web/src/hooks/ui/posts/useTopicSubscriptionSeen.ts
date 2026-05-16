import { useEffect, useRef } from 'react';
import { useMarkSubscriptionSeen } from '../../queries/subscriptions/useMarkSubscriptionSeen';

type Args = {
  isAuthenticated: boolean;
  latestPostId?: number;
  subscribed: boolean;
  topicId: number | null;
};

export function useTopicSubscriptionSeen({
  isAuthenticated,
  latestPostId,
  subscribed,
  topicId,
}: Args) {
  const markSubscriptionSeen = useMarkSubscriptionSeen();
  const seenTopicIdRef = useRef<number | null>(null);

  useEffect(() => {
    if (
      !isAuthenticated ||
      !subscribed ||
      !topicId ||
      seenTopicIdRef.current === topicId
    ) {
      return;
    }

    seenTopicIdRef.current = topicId;

    markSubscriptionSeen.mutate({
      subscribableType: 'Topic',
      subscribableId: topicId,
      lastSeenRecordId: latestPostId,
    });
  }, [
    isAuthenticated,
    latestPostId,
    markSubscriptionSeen,
    subscribed,
    topicId,
  ]);
}
