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

const containerClass = 'mt-4 flex flex-wrap items-center gap-3';

const scoreClass =
  'rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs font-semibold text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200';

const controlsClass = 'flex items-center gap-2';

const detailsButtonClass =
  'rounded-full border border-zinc-300 bg-white px-3 py-1 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-900';

const buttonBaseClass =
  'rounded-full border px-3 py-1 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-60';

const inactiveButtonClass =
  'border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-900';

const activeLikeClass =
  'border-emerald-300 bg-emerald-100 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-200';

const activeDislikeClass =
  'border-rose-300 bg-rose-100 text-rose-900 dark:border-rose-700 dark:bg-rose-950/60 dark:text-rose-200';

export function PostReactionControls({ topicId, post }: Props) {
  const toggleReaction = useTogglePostReaction(topicId);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const likeClass = joinClasses(
    buttonBaseClass,
    post.my_reaction === 'like' ? activeLikeClass : inactiveButtonClass,
  );
  const dislikeClass = joinClasses(
    buttonBaseClass,
    post.my_reaction === 'dislike' ? activeDislikeClass : inactiveButtonClass,
  );

  return (
    <div className={containerClass}>
      <div aria-label="Post reaction score" className={scoreClass}>
        Score {post.reaction_score}
      </div>

      <button
        type="button"
        className={detailsButtonClass}
        onClick={() => setIsDetailsOpen(true)}
      >
        View reactions
      </button>

      {post.can_react && (
        <div className={controlsClass}>
          <button
            type="button"
            aria-label="Like post"
            className={likeClass}
            onClick={() =>
              toggleReaction.mutate({ postId: post.id, kind: 'like' })
            }
            disabled={toggleReaction.isPending}
          >
            ▲ Like
          </button>
          <button
            type="button"
            aria-label="Dislike post"
            className={dislikeClass}
            onClick={() =>
              toggleReaction.mutate({ postId: post.id, kind: 'dislike' })
            }
            disabled={toggleReaction.isPending}
          >
            ▼ Dislike
          </button>
        </div>
      )}

      {toggleReaction.error && <ErrorState error={toggleReaction.error} />}
      <PostReactionDetailsModal
        topicId={topicId}
        postId={post.id}
        open={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
      />
    </div>
  );
}
