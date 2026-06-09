import { useState } from 'react';
import type { LoungePost } from '@forum/shared';
import { useLocation } from '@tanstack/react-router';
import { useAuth } from '../../ui/auth/useAuth';
import { useLoungePosts } from '../../hooks/queries/lounge/useLoungePosts';
import { useCreateLoungePost } from '../../hooks/queries/lounge/useCreateLoungePost';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { EmptyState } from '../../ui/feedback/EmptyState';
import { LoungePostForm } from './LoungePostForm';
import { LoungePostCard } from './LoungePostCard';
import { useLoungeTargetHighlight } from '../../hooks/ui/lounge/useLoungeTargetHighlight';
import {
  emptyPollFormValue,
  pollParamsFromForm,
  type PollFormValue,
} from '../../utils/polls/pollForm';

const pageClass = 'mx-auto w-full max-w-4xl';

const titleClass =
  'text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50';

const subtitleClass = 'mt-2 text-sm text-zinc-600 dark:text-zinc-400';

const listClass = 'mt-8 space-y-4';
const loadMoreWrapperClass = 'mt-6 flex justify-center';

const emptyLoungePosts: LoungePost[] = [];

export function LoungePage() {
  const location = useLocation();
  const { status } = useAuth();
  const isAuthenticated = status === 'authenticated';
  const authSettled = status === 'authenticated' || status === 'guest';
  const [newPostBody, setNewPostBody] = useState('');
  const [newPostImages, setNewPostImages] = useState<File[]>([]);
  const [newPostPoll, setNewPostPoll] =
    useState<PollFormValue>(emptyPollFormValue);

  const {
    data,
    isLoading,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useLoungePosts(authSettled);
  const createPost = useCreateLoungePost();

  const loungePosts = data?.lounge_posts ?? emptyLoungePosts;
  const { clearTargetElement, targetElementId, targetLoungePostId } =
    useLoungeTargetHighlight({
      locationHash: location.hash,
      locationState: location.state,
      loungePosts,
    });

  function submitPost() {
    const poll = pollParamsFromForm(newPostPoll);

    createPost.mutate(
      newPostImages.length > 0 || poll
        ? { body: newPostBody, images: newPostImages, poll }
        : newPostBody,
      {
        onSuccess: () => {
          setNewPostBody('');
          setNewPostImages([]);
          setNewPostPoll(emptyPollFormValue);
        },
      },
    );
  }

  return (
    <div className={pageClass}>
      <div>
        <h1 className={titleClass}>Lounge</h1>
        <p className={subtitleClass}>
          Free-form discussion for whatever does not need a category or topic.
        </p>
      </div>

      <LoungePostForm
        body={newPostBody}
        error={createPost.error}
        isAuthenticated={isAuthenticated}
        isPending={createPost.isPending}
        images={newPostImages}
        poll={newPostPoll}
        onBodyChange={setNewPostBody}
        onImagesChange={setNewPostImages}
        onPollChange={setNewPostPoll}
        onSubmit={submitPost}
      />

      {isLoading && <p className={subtitleClass}>Loading lounge posts...</p>}

      {error && <ErrorState error={error} />}

      {!isLoading && !error && loungePosts.length === 0 && (
        <div className={listClass}>
          <EmptyState title="No lounge posts yet." />
        </div>
      )}

      {!isLoading && !error && loungePosts.length > 0 && (
        <>
          <ul className={listClass}>
            {loungePosts.map((post) => (
              <LoungePostCard
                key={post.id}
                isAuthenticated={isAuthenticated}
                isHighlighted={targetElementId === `lounge-post-${post.id}`}
                post={post}
                targetElementId={targetElementId}
                targetLoungePostId={targetLoungePostId}
                onTargetHandled={clearTargetElement}
              />
            ))}
          </ul>

          {hasNextPage && (
            <div className={loadMoreWrapperClass}>
              <button
                type="button"
                className={subtitleClass}
                onClick={() => void fetchNextPage()}
                disabled={isFetchingNextPage}
              >
                {isFetchingNextPage ? 'Loading more...' : 'Load more'}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
