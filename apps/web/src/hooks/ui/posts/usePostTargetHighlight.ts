import { useEffect, useRef, useState } from 'react';
import type { Post } from '@forum/shared';

type Args = {
  locationHash: string;
  posts: Post[];
};

export function postIdFromHash(hash: string) {
  const match = hash.match(/^#?post-(\d+)$/);

  if (!match) return null;

  const postId = Number(match[1]);

  return Number.isFinite(postId) ? postId : null;
}

export function usePostTargetHighlight({ locationHash, posts }: Args) {
  const [targetPostId, setTargetPostId] = useState<number | null>(null);
  const hasScheduledHighlightRef = useRef(false);

  useEffect(() => {
    const postId = postIdFromHash(locationHash);

    const frameId = window.requestAnimationFrame(() => {
      setTargetPostId(postId);
      hasScheduledHighlightRef.current = false;
    });

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, [locationHash]);

  useEffect(() => {
    if (!targetPostId || hasScheduledHighlightRef.current) {
      return;
    }

    const hasTargetPost = posts.some((post) => post.id === targetPostId);

    if (!hasTargetPost) return;

    const element = document.getElementById(`post-${targetPostId}`);

    element?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });

    hasScheduledHighlightRef.current = true;

    const timeoutId = window.setTimeout(() => {
      setTargetPostId(null);
    }, 2500);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [targetPostId, posts]);

  return {
    targetPostId,
  };
}
