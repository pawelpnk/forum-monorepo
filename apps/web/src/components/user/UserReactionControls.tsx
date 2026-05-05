import type { PublicUser } from '@forum/shared';
import { joinClasses } from '../../helpers/joinClasses';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { useToggleUserReaction } from '../../hooks/queries/users/useToggleUserReaction';

type Props = {
  username: string;
  user: PublicUser;
};

const containerClass = 'mt-4 flex flex-wrap items-center gap-3';

const scoreClass =
  'rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs font-semibold text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200';

const controlsClass = 'flex items-center gap-2';

const buttonBaseClass =
  'rounded-full border px-3 py-1 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-60';

const inactiveButtonClass =
  'border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-900';

const activeLikeClass =
  'border-emerald-300 bg-emerald-100 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-200';

const activeDislikeClass =
  'border-rose-300 bg-rose-100 text-rose-900 dark:border-rose-700 dark:bg-rose-950/60 dark:text-rose-200';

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
