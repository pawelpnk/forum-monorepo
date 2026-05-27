import type { ApiError, GameLeaderboardItem } from '@forum/shared';
import { joinClasses } from '../../helpers/joinClasses';
import { EmptyState } from '../../ui/feedback/EmptyState';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { Avatar } from '../../ui/media/Avatar';
import { Card } from '../../ui/primitives/card/Card';
import { UserPresenceDot } from '../../ui/users/UserPresenceDot';

type Props = {
  items: GameLeaderboardItem[];
  currentUserId: number | null;
  isLoading: boolean;
  error: ApiError | null;
};

const cardClass = 'p-5';
const titleClass = 'text-base font-semibold text-zinc-950 dark:text-zinc-50';
const loadingClass = 'mt-4 text-sm text-zinc-500 dark:text-zinc-400';
const listClass = 'mt-4 space-y-2';
const rowClass =
  'flex items-center justify-between gap-3 rounded-lg border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-800';
const currentUserRowClass =
  'border-sky-300 bg-sky-50 dark:border-sky-900 dark:bg-sky-950/30';
const leftClass = 'flex min-w-0 items-center gap-3';
const rankClass =
  'w-7 text-right text-xs font-semibold text-zinc-500 dark:text-zinc-400';
const usernameClass = 'truncate font-medium text-zinc-900 dark:text-zinc-100';
const scoreClass = 'font-semibold text-zinc-950 dark:text-zinc-50';

export function GameLeaderboard({
  items,
  currentUserId,
  isLoading,
  error,
}: Props) {
  const hasItems = items.length > 0;

  return (
    <Card className={cardClass}>
      <h2 className={titleClass}>Leaderboard</h2>
      {error && <ErrorState error={error} />}
      {isLoading && <div className={loadingClass}>Loading leaderboard...</div>}
      {!isLoading && !error && !hasItems && (
        <EmptyState
          title="No scores yet"
          description="Be the first to submit one."
        />
      )}
      {!isLoading && !error && hasItems && (
        <ol className={listClass}>
          {items.map((item) => {
            const currentUser = currentUserId === item.user.id;

            return (
              <li
                key={`${item.user.id}-${item.rank}`}
                className={joinClasses(
                  rowClass,
                  currentUser && currentUserRowClass,
                )}
              >
                <div className={leftClass}>
                  <span className={rankClass}>{item.rank}</span>
                  <Avatar user={item.user} size="sm" />
                  <UserPresenceDot online={item.user.online} />
                  <span className={usernameClass}>{item.user.username}</span>
                </div>
                <span className={scoreClass}>{item.score}</span>
              </li>
            );
          })}
        </ol>
      )}
    </Card>
  );
}
