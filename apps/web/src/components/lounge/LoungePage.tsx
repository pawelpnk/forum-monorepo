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
    ? 'Loading more...'
    : 'Load more';
  const { clearTargetElement, targetElementId, targetLoungePostId } =
    useLoungeTargetHighlight({
      locationHash: location.hash,
      locationState: location.state,
      loungePosts,
    });

  return (
    <div className={pageClass}>
      <div>
        <h1 className={titleClass}>Lounge</h1>
        <p className={subtitleClass}>
          Free-form discussion for whatever does not need a category or topic.
        </p>
      </div>

      <LoungePostForm />

      {isLoading && <p className={subtitleClass}>Loading lounge posts...</p>}

      {error && <ErrorState error={error} />}

      {showEmptyState && (
        <div className={listClass}>
          <EmptyState title="No lounge posts yet." />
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
                onClick={() => void fetchNextPage()}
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
