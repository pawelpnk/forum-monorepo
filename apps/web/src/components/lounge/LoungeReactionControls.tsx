import { useState, type ReactNode } from 'react';
import type { ApiError, ReactionKind } from '@forum/shared';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { DislikeIcon, LikeIcon, ReactionsIcon } from '../../ui/icons';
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
    iconButtonClass,
    myReaction === 'like' ? activeLikeClass : null,
  );
  const dislikeClass = joinClasses(
    iconButtonClass,
    myReaction === 'dislike' ? activeDislikeClass : null,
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

        <span
          aria-label={`${label[0].toUpperCase()}${label.slice(1)} reaction score`}
          className={scoreBadgeClass}
        >
          {reactionScore}
        </span>

        {canReact && (
          <>
            <button
              type="button"
              aria-label={`Like ${label}`}
              title="Like"
              className={likeClass}
              onClick={() => onReact('like')}
              disabled={isPending}
            >
              <LikeIcon />
            </button>
            <button
              type="button"
              aria-label={`Dislike ${label}`}
              title="Dislike"
              className={dislikeClass}
              onClick={() => onReact('dislike')}
              disabled={isPending}
            >
              <DislikeIcon />
            </button>
          </>
        )}
      </div>

      {error && (
        <div className={errorWrapperClass}>
          <ErrorState error={error} />
        </div>
      )}
      {renderDetailsModal({
        open: isDetailsOpen,
        onClose: () => setIsDetailsOpen(false),
      })}
    </div>
  );
}
