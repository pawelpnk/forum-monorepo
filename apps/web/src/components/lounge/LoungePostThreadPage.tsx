import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useParams } from '@tanstack/react-router';
import { useAuth } from '../../ui/auth/useAuth';
import { EmptyState } from '../../ui/feedback/EmptyState';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { useLoungePost } from '../../hooks/queries/lounge/useLoungePost';
import { LoungePostCard } from './LoungePostCard';

const pageClass = 'mx-auto w-full max-w-4xl';

const navClass = 'mb-6';

const backLinkClass =
  'inline-flex text-sm font-medium text-sky-700 transition hover:text-sky-800 dark:text-sky-300 dark:hover:text-sky-200';

const titleClass =
  'text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50';

const subtitleClass = 'mt-2 text-sm text-zinc-600 dark:text-zinc-400';

const listClass = 'mt-8 space-y-4';

function targetIdFromHash(hash: string) {
  const normalizedHash = hash.startsWith('#') ? hash.slice(1) : hash;
  const match = normalizedHash.match(/^lounge-(post|reply)-(\d+)$/);

  return match ? normalizedHash : null;
}

export function LoungePostThreadPage() {
  const location = useLocation();
  const { loungePostId } = useParams({ from: '/lounge/posts/$loungePostId' });
  const loungePostIdNum = Number(loungePostId);
  const loungePostIdOrNull = Number.isFinite(loungePostIdNum)
    ? loungePostIdNum
    : null;
  const { status } = useAuth();
  const isAuthenticated = status === 'authenticated';
  const { data, isLoading, error } = useLoungePost(loungePostIdOrNull);
  const [targetElementId, setTargetElementId] = useState<string | null>(() =>
    targetIdFromHash(location.hash),
  );
  const clearTargetElement = useCallback(() => {
    setTargetElementId(null);
  }, []);
  const targetLoungePostId = targetElementId?.startsWith('lounge-reply-')
    ? loungePostIdOrNull
    : null;

  useEffect(() => {
    const frameId = window.requestAnimationFrame(() => {
      setTargetElementId(targetIdFromHash(location.hash));
    });

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, [location.hash]);

  if (!loungePostIdOrNull) {
    return (
      <div className={pageClass}>
        <ThreadNav />
        <h1 className={titleClass}>Lounge post</h1>
        <p className={subtitleClass}>Invalid lounge post id.</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className={pageClass}>
        <ThreadNav />
        <h1 className={titleClass}>Lounge post</h1>
        <p className={subtitleClass}>Loading lounge post...</p>
      </div>
    );
  }

  if (error) return <ErrorState error={error} />;

  if (!data) {
    return <EmptyState title="Lounge post not found." />;
  }

  return (
    <div className={pageClass}>
      <ThreadNav />
      <h1 className={titleClass}>Lounge post</h1>
      <ul className={listClass}>
        <LoungePostCard
          key={data.lounge_post.id}
          isAuthenticated={isAuthenticated}
          isHighlighted={
            targetElementId === `lounge-post-${data.lounge_post.id}`
          }
          post={data.lounge_post}
          targetElementId={targetElementId}
          targetLoungePostId={targetLoungePostId}
          defaultRepliesExpanded
          onTargetHandled={clearTargetElement}
        />
      </ul>
    </div>
  );
}

function ThreadNav() {
  return (
    <nav className={navClass}>
      <Link to="/lounge" className={backLinkClass}>
        ← Back to Lounge
      </Link>
    </nav>
  );
}
