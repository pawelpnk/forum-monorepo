import { useState } from 'react';
import type { Post } from '@forum/shared';
import { usePostReactionDetails } from '../../hooks/queries/posts/usePostReactionDetails';
import { useTogglePostReaction } from '../../hooks/queries/posts/useTogglePostReaction';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { DislikeIcon, LikeIcon, ReactionsIcon } from '../../ui/icons';
import { joinClasses } from '../../helpers/joinClasses';
import { ReactionDetailsModal } from '../reactions/ReactionDetailsModal';
import {
  containerClass,
  controlsClass,
  iconButtonClass,
  scoreBadgeClass,
  activeLikeClass,
  activeDislikeClass,
  errorWrapperClass,
} from '../../styles/posts/PostReactionControls';

type Props = {
  topicId: number;
  post: Post;
};

export function PostReactionControls({ topicId, post }: Props) {
  const toggleReaction = useTogglePostReaction(topicId);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const reactionDetails = usePostReactionDetails(
    topicId,
    post.id,
    isDetailsOpen,
  );

  const likeClass = joinClasses(
    iconButtonClass,
    post.my_reaction === 'like' ? activeLikeClass : null,
  );
  const dislikeClass = joinClasses(
    iconButtonClass,
    post.my_reaction === 'dislike' ? activeDislikeClass : null,
  );

  function closeReactionDetails() {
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

      {isDetailsOpen && (
        <ReactionDetailsModal
          open={isDetailsOpen}
          onClose={closeReactionDetails}
          title="Reactions"
          data={reactionDetails.data}
          isLoading={reactionDetails.isLoading}
          error={reactionDetails.error}
        />
      )}
    </div>
  );
}
