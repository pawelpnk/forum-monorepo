import { useState } from 'react';
import type { Post } from '@forum/shared';
import { useTogglePostReaction } from '../../hooks/queries/posts/useTogglePostReaction';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { joinClasses } from '../../helpers/joinClasses';
import { PostReactionDetailsModal } from './PostReactionDetailsModal';

type Props = {
  topicId: number;
  post: Post;
};

const containerClass = 'flex flex-col items-end gap-2';

const controlsClass = 'flex items-center gap-2';

const iconButtonClass = `inline-flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-300 bg-white text-zinc-700 
  transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-950 
  dark:text-zinc-200 dark:hover:bg-zinc-900`;

const activeLikeClass =
  'border-emerald-300 bg-emerald-100 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-200';

const activeDislikeClass =
  'border-rose-300 bg-rose-100 text-rose-900 dark:border-rose-700 dark:bg-rose-950/60 dark:text-rose-200';

const errorWrapperClass = 'max-w-sm';

function ReactionsIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function LikeIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d="M12 5 4 17h16L12 5z" />
    </svg>
  );
}

function DislikeIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d="M12 19 4 7h16l-8 12z" />
    </svg>
  );
}

export function PostReactionControls({ topicId, post }: Props) {
  const toggleReaction = useTogglePostReaction(topicId);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const likeClass = joinClasses(
    iconButtonClass,
    post.my_reaction === 'like' ? activeLikeClass : null,
  );
  const dislikeClass = joinClasses(
    iconButtonClass,
    post.my_reaction === 'dislike' ? activeDislikeClass : null,
  );

  return (
    <div className={containerClass}>
      <div className={controlsClass}>
        <button
          type="button"
          className={iconButtonClass}
          aria-label="View reactions"
          title="View reactions"
          onClick={() => setIsDetailsOpen(true)}
        >
          <ReactionsIcon />
        </button>

        {post.can_react && (
          <>
            <button
              type="button"
              aria-label="Like post"
              title="Like"
              className={likeClass}
              onClick={() =>
                toggleReaction.mutate({ postId: post.id, kind: 'like' })
              }
              disabled={toggleReaction.isPending}
            >
              <LikeIcon />
            </button>

            <button
              type="button"
              aria-label="Dislike post"
              title="Dislike"
              className={dislikeClass}
              onClick={() =>
                toggleReaction.mutate({ postId: post.id, kind: 'dislike' })
              }
              disabled={toggleReaction.isPending}
            >
              <DislikeIcon />
            </button>
          </>
        )}
      </div>

      {toggleReaction.error && (
        <div className={errorWrapperClass}>
          <ErrorState error={toggleReaction.error} />
        </div>
      )}

      <PostReactionDetailsModal
        topicId={topicId}
        postId={post.id}
        open={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
      />
    </div>
  );
}
