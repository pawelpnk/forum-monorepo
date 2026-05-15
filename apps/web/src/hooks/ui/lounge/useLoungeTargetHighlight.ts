import { useCallback, useEffect, useState } from 'react';
import type { LoungePost } from '@forum/shared';

type Args = {
  locationHash: string;
  locationState: unknown;
  loungePosts: LoungePost[];
};

function targetIdFromHash(hash: string) {
  const normalizedHash = hash.startsWith('#') ? hash.slice(1) : hash;
  const match = normalizedHash.match(/^lounge-(post|reply)-(\d+)$/);

  return match ? normalizedHash : null;
}

function loungePostIdFromLocationState(state: unknown) {
  if (!state || typeof state !== 'object' || !('loungePostId' in state)) {
    return null;
  }

  const loungePostId = state.loungePostId;

  return typeof loungePostId === 'number' ? loungePostId : null;
}

export function useLoungeTargetHighlight({
  locationHash,
  locationState,
  loungePosts,
}: Args) {
  const [targetElementId, setTargetElementId] = useState<string | null>(null);
  const [targetLoungePostId, setTargetLoungePostId] = useState<number | null>(
    null,
  );

  const clearTargetElement = useCallback(() => {
    setTargetElementId(null);
  }, []);

  useEffect(() => {
    const targetId = targetIdFromHash(locationHash);
    const targetLoungePostId = loungePostIdFromLocationState(locationState);

    const frameId = window.requestAnimationFrame(() => {
      setTargetElementId(targetId);
      setTargetLoungePostId(targetLoungePostId);
    });

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, [locationHash, locationState]);

  useEffect(() => {
    if (
      !targetElementId ||
      !targetElementId.startsWith('lounge-post-') ||
      !loungePosts.some((post) => `lounge-post-${post.id}` === targetElementId)
    ) {
      return;
    }

    const element = document.getElementById(targetElementId);

    element?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });

    const timeoutId = window.setTimeout(clearTargetElement, 2500);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [clearTargetElement, targetElementId, loungePosts]);

  return {
    clearTargetElement,
    targetElementId,
    targetLoungePostId,
  };
}
