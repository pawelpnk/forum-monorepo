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

const VIEW_REACTIONS_LABEL = 'View reactions';
const POST_REACTION_SCORE_LABEL = 'Post reaction score';
const LIKE_POST_LABEL = 'Like post';
const DISLIKE_POST_LABEL = 'Dislike post';
const LIKE_TITLE = 'Like';
const DISLIKE_TITLE = 'Dislike';
const REACTIONS_MODAL_TITLE = 'Reactions';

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

  function openReactionDetails() {
    setIsDetailsOpen(true);
  }

  function likePost() {
    toggleReaction.mutate({ postId: post.id, kind: 'like' });
  }

  function dislikePost() {
    toggleReaction.mutate({ postId: post.id, kind: 'dislike' });
  }

  return (
    <div className={containerClass}>
      <div className={controlsClass}>
        <button
          type="button"
          className={iconButtonClass}
          aria-label={VIEW_REACTIONS_LABEL}
          title={VIEW_REACTIONS_LABEL}
          onClick={openReactionDetails}
        >
          <ReactionsIcon />
        </button>

        <span
          aria-label={POST_REACTION_SCORE_LABEL}
          className={scoreBadgeClass}
        >
          {post.reaction_score}
        </span>

        {post.can_react && (
          <>
            <button
              type="button"
              aria-label={LIKE_POST_LABEL}
              title={LIKE_TITLE}
              className={likeClass}
              onClick={likePost}
              disabled={toggleReaction.isPending}
            >
              <LikeIcon />
            </button>

            <button
              type="button"
              aria-label={DISLIKE_POST_LABEL}
              title={DISLIKE_TITLE}
              className={dislikeClass}
              onClick={dislikePost}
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
          title={REACTIONS_MODAL_TITLE}
          data={reactionDetails.data}
          isLoading={reactionDetails.isLoading}
          error={reactionDetails.error}
        />
      )}
    </div>
  );
}
