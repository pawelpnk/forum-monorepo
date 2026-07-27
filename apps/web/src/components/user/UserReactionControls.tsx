import type { PublicUser } from '@forum/shared';
import { joinClasses } from '../../helpers/joinClasses';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { useToggleUserReaction } from '../../hooks/queries/users/useToggleUserReaction';
import {
  containerClass,
  scoreClass,
  controlsClass,
  buttonBaseClass,
  inactiveButtonClass,
  activeLikeClass,
  activeDislikeClass,
} from '../../styles/user/UserReactionControls';

type Props = {
  username: string;
  user: PublicUser;
};

const USER_REACTION_SCORE_LABEL = 'User reaction score';
const LIKE_USER_LABEL = 'Like user';
const DISLIKE_USER_LABEL = 'Dislike user';
const LIKE_BUTTON_TEXT = '▲ Like';
const DISLIKE_BUTTON_TEXT = '▼ Dislike';

export function UserReactionControls({ username, user }: Props) {
  const toggleReaction = useToggleUserReaction(username);
  const isTogglingReaction = toggleReaction.isPending;
  const hasLikedUser = user.my_reaction === 'like';
  const hasDislikedUser = user.my_reaction === 'dislike';
  const reactionScoreLabel = `Score ${user.reaction_score}`;

  const likeClass = joinClasses(
    buttonBaseClass,
    hasLikedUser ? activeLikeClass : inactiveButtonClass,
  );

  const dislikeClass = joinClasses(
    buttonBaseClass,
    hasDislikedUser ? activeDislikeClass : inactiveButtonClass,
  );

  function likeUser() {
    toggleReaction.mutate({ kind: 'like' });
  }

  function dislikeUser() {
    toggleReaction.mutate({ kind: 'dislike' });
  }

  return (
    <div className={containerClass}>
      <div aria-label={USER_REACTION_SCORE_LABEL} className={scoreClass}>
        {reactionScoreLabel}
      </div>

      {user.can_react && (
        <div className={controlsClass}>
          <button
            type="button"
            aria-label={LIKE_USER_LABEL}
            className={likeClass}
            onClick={likeUser}
            disabled={isTogglingReaction}
          >
            {LIKE_BUTTON_TEXT}
          </button>
          <button
            type="button"
            aria-label={DISLIKE_USER_LABEL}
            className={dislikeClass}
            onClick={dislikeUser}
            disabled={isTogglingReaction}
          >
            {DISLIKE_BUTTON_TEXT}
          </button>
        </div>
      )}

      {toggleReaction.error && <ErrorState error={toggleReaction.error} />}
    </div>
  );
}
