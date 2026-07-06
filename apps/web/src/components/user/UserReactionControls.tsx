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

export function UserReactionControls({ username, user }: Props) {
  const toggleReaction = useToggleUserReaction(username);

  const likeClass = joinClasses(
    buttonBaseClass,
    user.my_reaction === 'like' ? activeLikeClass : inactiveButtonClass,
  );

  const dislikeClass = joinClasses(
    buttonBaseClass,
    user.my_reaction === 'dislike' ? activeDislikeClass : inactiveButtonClass,
  );

  return (
    <div className={containerClass}>
      <div aria-label="User reaction score" className={scoreClass}>
        Score {user.reaction_score}
      </div>

      {user.can_react && (
        <div className={controlsClass}>
          <button
            type="button"
            aria-label="Like user"
            className={likeClass}
            onClick={() => toggleReaction.mutate({ kind: 'like' })}
            disabled={toggleReaction.isPending}
          >
            ▲ Like
          </button>
          <button
            type="button"
            aria-label="Dislike user"
            className={dislikeClass}
            onClick={() => toggleReaction.mutate({ kind: 'dislike' })}
            disabled={toggleReaction.isPending}
          >
            ▼ Dislike
          </button>
        </div>
      )}

      {toggleReaction.error && <ErrorState error={toggleReaction.error} />}
    </div>
  );
}
