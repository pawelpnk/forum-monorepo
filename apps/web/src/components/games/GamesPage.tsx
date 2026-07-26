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

const GAMES_TITLE = 'Games';
const GAMES_SUBTITLE =
  'Take a quiet break, chase a personal best, and climb a friendly leaderboard.';
const LOADING_GAMES_LABEL = 'Loading games...';
const SNAKE_TITLE = 'Snake';
const SNAKE_DESCRIPTION =
  'Guide the snake, eat food, and avoid walls and yourself.';
const TETRIS_TITLE = 'Tetris';
const TETRIS_DESCRIPTION =
  'Stack falling pieces, clear lines, and keep the board alive.';

export function GamesPage() {
  const summary = useGamesSummary();
  const snakeTopScore = topScoreFor(summary.data, 'snake');
  const tetrisTopScore = topScoreFor(summary.data, 'tetris');

  return (
    <section className={pageClass}>
      <div className={headerClass}>
        <h1 className={titleClass}>{GAMES_TITLE}</h1>
        <p className={subtitleClass}>{GAMES_SUBTITLE}</p>
      </div>

      {summary.error && <ErrorState error={summary.error} />}
      {summary.isLoading && (
        <Card>
          <div className={loadingClass}>{LOADING_GAMES_LABEL}</div>
        </Card>
      )}

      <div className={gridClass}>
        <GameCard
          gameKey="snake"
          title={SNAKE_TITLE}
          description={SNAKE_DESCRIPTION}
          topScore={snakeTopScore}
        />
        <GameCard
          gameKey="tetris"
          title={TETRIS_TITLE}
          description={TETRIS_DESCRIPTION}
          topScore={tetrisTopScore}
        />
      </div>
    </section>
  );
}
