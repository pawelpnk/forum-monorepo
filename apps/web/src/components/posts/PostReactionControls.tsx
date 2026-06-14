import { useState } from 'react';
import type { Post } from '@forum/shared';
import { useTogglePostReaction } from '../../hooks/queries/posts/useTogglePostReaction';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { DislikeIcon, LikeIcon, ReactionsIcon } from '../../ui/icons';
import { joinClasses } from '../../helpers/joinClasses';
import { PostReactionDetailsModal } from './PostReactionDetailsModal';

type Props = {
  topicId: number;
  post: Post;
};

const containerClass = 'flex flex-col items-end gap-2';

const controlsClass = 'flex items-center gap-2';

const controlSurfaceClass = `inline-flex h-9 items-center justify-center rounded-xl border border-zinc-300 bg-white text-zinc-700
  dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200`;

const iconButtonClass = `${controlSurfaceClass} w-9
  transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-60 dark:hover:bg-zinc-900`;

const scoreBadgeClass = `${controlSurfaceClass} min-w-9 px-2 text-sm font-semibold tabular-nums`;

const activeLikeClass =
  'border-emerald-300 bg-emerald-100 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-200';

const activeDislikeClass =
  'border-rose-300 bg-rose-100 text-rose-900 dark:border-rose-700 dark:bg-rose-950/60 dark:text-rose-200';

const errorWrapperClass = 'max-w-sm';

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

        <span aria-label="Post reaction score" className={scoreBadgeClass}>
          {post.reaction_score}
        </span>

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
