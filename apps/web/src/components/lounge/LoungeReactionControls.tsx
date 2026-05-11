import { useState, type ReactNode } from 'react';
import type { ApiError, ReactionKind } from '@forum/shared';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { joinClasses } from '../../helpers/joinClasses';

type Props = {
  label: 'lounge post' | 'lounge reply';
  reactionScore: number;
  myReaction: ReactionKind | null;
  canReact: boolean;
  isPending: boolean;
  error: ApiError | null;
  onReact: (kind: ReactionKind) => void;
  renderDetailsModal: (props: {
    open: boolean;
    onClose: () => void;
  }) => ReactNode;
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

export function LoungeReactionControls({
  label,
  reactionScore,
  myReaction,
  canReact,
  isPending,
  error,
  onReact,
  renderDetailsModal,
}: Props) {
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const likeClass = joinClasses(
    buttonBaseClass,
    myReaction === 'like' ? activeLikeClass : inactiveButtonClass,
  );
  const dislikeClass = joinClasses(
    buttonBaseClass,
    myReaction === 'dislike' ? activeDislikeClass : inactiveButtonClass,
  );

  return (
    <div className={containerClass}>
      <div aria-label={`${label} reaction score`} className={scoreClass}>
        Score {reactionScore}
      </div>

      <button
        type="button"
        className={detailsButtonClass}
        onClick={() => setIsDetailsOpen(true)}
      >
        View reactions
      </button>

      {canReact && (
        <div className={controlsClass}>
          <button
            type="button"
            aria-label={`Like ${label}`}
            className={likeClass}
            onClick={() => onReact('like')}
            disabled={isPending}
          >
            ▲ Like
          </button>
          <button
            type="button"
            aria-label={`Dislike ${label}`}
            className={dislikeClass}
            onClick={() => onReact('dislike')}
            disabled={isPending}
          >
            ▼ Dislike
          </button>
        </div>
      )}

      {error && <ErrorState error={error} />}
      {renderDetailsModal({
        open: isDetailsOpen,
        onClose: () => setIsDetailsOpen(false),
      })}
    </div>
  );
}
