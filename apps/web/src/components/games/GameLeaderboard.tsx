import type { ApiError, GameLeaderboardItem } from '@forum/shared';
import { joinClasses } from '../../helpers/joinClasses';
import { EmptyState } from '../../ui/feedback/EmptyState';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { Avatar } from '../../ui/media/Avatar';
import { Card } from '../../ui/primitives/card/Card';
import { UserPresenceDot } from '../../ui/users/UserPresenceDot';
import {
  cardClass,
  titleClass,
  loadingClass,
  listClass,
  rowClass,
  currentUserRowClass,
  leftClass,
  rankClass,
  usernameClass,
  scoreClass,
} from '../../styles/games/GameLeaderboard';

type Props = {
  items: GameLeaderboardItem[];
  currentUserId: number | null;
  isLoading: boolean;
  error: ApiError | null;
};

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
