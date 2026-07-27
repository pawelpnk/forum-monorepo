import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useParams } from '@tanstack/react-router';
import { useAuthAccess } from '../../ui/auth/useAuthAccess';
import { EmptyState } from '../../ui/feedback/EmptyState';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { useLoungePost } from '../../hooks/queries/lounge/useLoungePost';
import { targetIdFromHash } from '../../utils/lounge/targetIdFromHash';
import { LoungePostCard } from './LoungePostCard';
import {
  pageClass,
  navClass,
  backLinkClass,
  titleClass,
  subtitleClass,
  listClass,
} from '../../styles/lounge/LoungePostThreadPage';

const BACK_TO_LOUNGE_LABEL = '← Back to Lounge';
const LOUNGE_POST_TITLE = 'Lounge post';
const INVALID_LOUNGE_POST_MESSAGE = 'Invalid lounge post id.';
const LOADING_LOUNGE_POST_MESSAGE = 'Loading lounge post...';
const LOUNGE_POST_NOT_FOUND_TITLE = 'Lounge post not found.';

export function LoungePostThreadPage() {
  const location = useLocation();
  const { loungePostId } = useParams({ from: '/lounge/posts/$loungePostId' });
  const parsedLoungePostId = Number(loungePostId);
  const hasValidLoungePostId = Number.isFinite(parsedLoungePostId);
  const loungePostIdOrNull = hasValidLoungePostId ? parsedLoungePostId : null;
  const { isAuthenticated } = useAuthAccess();
  const { data, isLoading, error } = useLoungePost(loungePostIdOrNull);
  const [targetElementId, setTargetElementId] = useState<string | null>(() =>
    targetIdFromHash(location.hash),
  );
  const clearTargetElement = useCallback(() => {
    setTargetElementId(null);
  }, []);
  const threadNav = (
    <nav className={navClass}>
      <Link to="/lounge" className={backLinkClass}>
        {BACK_TO_LOUNGE_LABEL}
      </Link>
    </nav>
  );
  const pageTitle = <h1 className={titleClass}>{LOUNGE_POST_TITLE}</h1>;
  const targetIsReply = targetElementId?.startsWith('lounge-reply-') ?? false;
  const targetLoungePostId = targetIsReply ? loungePostIdOrNull : null;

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
        {threadNav}
        {pageTitle}
        <p className={subtitleClass}>{INVALID_LOUNGE_POST_MESSAGE}</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className={pageClass}>
        {threadNav}
        {pageTitle}
        <p className={subtitleClass}>{LOADING_LOUNGE_POST_MESSAGE}</p>
      </div>
    );
  }

  if (error) return <ErrorState error={error} />;

  if (!data) {
    return <EmptyState title={LOUNGE_POST_NOT_FOUND_TITLE} />;
  }

  const loungePost = data.lounge_post;
  const loungePostElementId = `lounge-post-${loungePost.id}`;
  const isPostHighlighted = targetElementId === loungePostElementId;

  return (
    <div className={pageClass}>
      {threadNav}
      {pageTitle}
      <ul className={listClass}>
        <LoungePostCard
          key={loungePost.id}
          isAuthenticated={isAuthenticated}
          isHighlighted={isPostHighlighted}
          post={loungePost}
          targetElementId={targetElementId}
          targetLoungePostId={targetLoungePostId}
          defaultRepliesExpanded
          onTargetHandled={clearTargetElement}
        />
      </ul>
    </div>
  );
}
