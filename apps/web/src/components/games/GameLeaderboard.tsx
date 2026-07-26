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

const LEADERBOARD_TITLE = 'Leaderboard';
const LOADING_LEADERBOARD_LABEL = 'Loading leaderboard...';
const EMPTY_LEADERBOARD_TITLE = 'No scores yet';
const EMPTY_LEADERBOARD_DESCRIPTION = 'Be the first to submit one.';

export function GameLeaderboard({
  items,
  currentUserId,
  isLoading,
  error,
}: Props) {
  const hasItems = items.length > 0;
  const showEmptyState = !isLoading && !error && !hasItems;
  const showLeaderboard = !isLoading && !error && hasItems;

  return (
    <Card className={cardClass}>
      <h2 className={titleClass}>{LEADERBOARD_TITLE}</h2>
      {error && <ErrorState error={error} />}
      {isLoading && (
        <div className={loadingClass}>{LOADING_LEADERBOARD_LABEL}</div>
      )}
      {showEmptyState && (
        <EmptyState
          title={EMPTY_LEADERBOARD_TITLE}
          description={EMPTY_LEADERBOARD_DESCRIPTION}
        />
      )}
      {showLeaderboard && (
        <ol className={listClass}>
          {items.map((item) => {
            const isCurrentUser = currentUserId === item.user.id;
            const rowClasses = joinClasses(
              rowClass,
              isCurrentUser && currentUserRowClass,
            );

            return (
              <li key={`${item.user.id}-${item.rank}`} className={rowClasses}>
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
