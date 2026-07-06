import { useState, type ReactNode } from 'react';
import type { ApiError, ReactionKind } from '@forum/shared';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { DislikeIcon, LikeIcon, ReactionsIcon } from '../../ui/icons';
import { joinClasses } from '../../helpers/joinClasses';
import {
  containerClass,
  controlsClass,
  iconButtonClass,
  scoreBadgeClass,
  activeLikeClass,
  activeDislikeClass,
  errorWrapperClass,
} from '../../styles/lounge/LoungeReactionControls';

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
