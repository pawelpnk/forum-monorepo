import { GameCard } from './GameCard';
import { useGamesSummary } from '../../hooks/queries/games/useGamesSummary';
import { Card } from '../../ui/primitives/card/Card';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { topScoreFor } from '../../utils/games/topScoreFor';
import {
  pageClass,
  headerClass,
  titleClass,
  subtitleClass,
  gridClass,
  loadingClass,
} from '../../styles/games/GamesPage';

export function GamesPage() {
  const summary = useGamesSummary();
  const snakeTopScore = topScoreFor(summary.data, 'snake');
  const tetrisTopScore = topScoreFor(summary.data, 'tetris');

  return (
    <section className={pageClass}>
      <div className={headerClass}>
        <h1 className={titleClass}>Games</h1>
        <p className={subtitleClass}>
          Take a quiet break, chase a personal best, and climb a friendly
          leaderboard.
        </p>
      </div>

      {summary.error && <ErrorState error={summary.error} />}
      {summary.isLoading && (
        <Card>
          <div className={loadingClass}>Loading games...</div>
        </Card>
      )}

      <div className={gridClass}>
        <GameCard
          gameKey="snake"
          title="Snake"
          description="Guide the snake, eat food, and avoid walls and yourself."
          topScore={snakeTopScore}
        />
        <GameCard
          gameKey="tetris"
          title="Tetris"
          description="Stack falling pieces, clear lines, and keep the board alive."
          topScore={tetrisTopScore}
        />
      </div>
    </section>
  );
}
