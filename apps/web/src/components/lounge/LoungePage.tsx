import type { LoungePost } from '@forum/shared';
import { useLocation } from '@tanstack/react-router';
import { useAuthAccess } from '../../ui/auth/useAuthAccess';
import { useLoungePosts } from '../../hooks/queries/lounge/useLoungePosts';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { EmptyState } from '../../ui/feedback/EmptyState';
import { LoungePostForm } from './LoungePostForm';
import { LoungePostCard } from './LoungePostCard';
import { useLoungeTargetHighlight } from '../../hooks/ui/lounge/useLoungeTargetHighlight';
import {
  pageClass,
  titleClass,
  subtitleClass,
  listClass,
  loadMoreWrapperClass,
} from '../../styles/lounge/LoungePage';

const emptyLoungePosts: LoungePost[] = [];
const LOUNGE_TITLE = 'Lounge';
const LOUNGE_SUBTITLE =
  'Free-form discussion for whatever does not need a category or topic.';
const LOADING_LOUNGE_POSTS_LABEL = 'Loading lounge posts...';
const EMPTY_LOUNGE_POSTS_TITLE = 'No lounge posts yet.';
const LOADING_MORE_LABEL = 'Loading more...';
const LOAD_MORE_LABEL = 'Load more';

export function LoungePage() {
  const location = useLocation();
  const { status, isAuthenticated } = useAuthAccess();
  const authSettled = status === 'authenticated' || status === 'guest';

  const {
    data,
    isLoading,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useLoungePosts(authSettled);

  const loungePosts = data?.lounge_posts ?? emptyLoungePosts;
  const hasLoungePosts = loungePosts.length > 0;
  const showEmptyState = !isLoading && !error && !hasLoungePosts;
  const showLoungePosts = !isLoading && !error && hasLoungePosts;
  const showLoadMore = showLoungePosts && hasNextPage;
  const loadMoreButtonLabel = isFetchingNextPage
    ? LOADING_MORE_LABEL
    : LOAD_MORE_LABEL;
  const { clearTargetElement, targetElementId, targetLoungePostId } =
    useLoungeTargetHighlight({
      locationHash: location.hash,
      locationState: location.state,
      loungePosts,
    });

  function loadMorePosts() {
    void fetchNextPage();
  }

  return (
    <div className={pageClass}>
      <div>
        <h1 className={titleClass}>{LOUNGE_TITLE}</h1>
        <p className={subtitleClass}>{LOUNGE_SUBTITLE}</p>
      </div>

      <LoungePostForm />

      {isLoading && (
        <p className={subtitleClass}>{LOADING_LOUNGE_POSTS_LABEL}</p>
      )}

      {error && <ErrorState error={error} />}

      {showEmptyState && (
        <div className={listClass}>
          <EmptyState title={EMPTY_LOUNGE_POSTS_TITLE} />
        </div>
      )}

      {showLoungePosts && (
        <>
          <ul className={listClass}>
            {loungePosts.map((post) => {
              const postElementId = `lounge-post-${post.id}`;
              const isHighlighted = targetElementId === postElementId;

              return (
                <LoungePostCard
                  key={post.id}
                  isAuthenticated={isAuthenticated}
                  isHighlighted={isHighlighted}
                  post={post}
                  targetElementId={targetElementId}
                  targetLoungePostId={targetLoungePostId}
                  onTargetHandled={clearTargetElement}
                />
              );
            })}
          </ul>

          {showLoadMore && (
            <div className={loadMoreWrapperClass}>
              <button
                type="button"
                className={subtitleClass}
                onClick={loadMorePosts}
                disabled={isFetchingNextPage}
              >
                {loadMoreButtonLabel}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
