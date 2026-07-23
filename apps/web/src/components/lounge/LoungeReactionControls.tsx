import { useState } from 'react';
import type { ApiError, ReactionKind } from '@forum/shared';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { DislikeIcon, LikeIcon, ReactionsIcon } from '../../ui/icons';
import { joinClasses } from '../../helpers/joinClasses';
import {
  useLoungeReactionDetails,
  type LoungeReactionDetailsTarget,
} from '../../hooks/queries/lounge/useLoungeReactionDetails';
import { ReactionDetailsModal } from '../reactions/ReactionDetailsModal';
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
  reactionable: Reactionable;
  isPending: boolean;
  error: ApiError | null;
  onReact: (kind: ReactionKind) => void;
  detailsTarget: LoungeReactionDetailsTarget;
};

type Reactionable = {
  reaction_score: number;
  my_reaction: ReactionKind | null;
  can_react: boolean;
};

export function LoungeReactionControls({
  label,
  reactionable,
  isPending,
  error,
  onReact,
  detailsTarget,
}: Props) {
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const reactionDetails = useLoungeReactionDetails(
    detailsTarget,
    isDetailsOpen,
  );

  const scoreAriaLabel = `${label[0].toUpperCase()}${label.slice(1)} reaction score`;
  const likeClass = joinClasses(
    iconButtonClass,
    reactionable.my_reaction === 'like' ? activeLikeClass : null,
  );
  const dislikeClass = joinClasses(
    iconButtonClass,
    reactionable.my_reaction === 'dislike' ? activeDislikeClass : null,
  );

  function closeDetails() {
    setIsDetailsOpen(false);
  }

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

        <span aria-label={scoreAriaLabel} className={scoreBadgeClass}>
          {reactionable.reaction_score}
        </span>

        {reactionable.can_react && (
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

      <ReactionDetailsModal
        open={isDetailsOpen}
        onClose={closeDetails}
        title="Reactions"
        data={reactionDetails.data}
        isLoading={reactionDetails.isLoading}
        error={reactionDetails.error}
      />
    </div>
  );
}
