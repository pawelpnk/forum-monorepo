import type { GamesSummaryResponse } from '@forum/shared';
import { GameCard } from './GameCard';
import { useGamesSummary } from '../../hooks/queries/games/useGamesSummary';
import { Card } from '../../ui/primitives/card/Card';
import { ErrorState } from '../../ui/feedback/ErrorState';

const pageClass = 'space-y-6';
const headerClass = 'space-y-2';
const titleClass =
  'text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50';
const subtitleClass = 'text-sm text-zinc-600 dark:text-zinc-400';
const gridClass = 'grid gap-4 md:grid-cols-2';
const loadingClass = 'p-5 text-sm text-zinc-500 dark:text-zinc-400';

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

function topScoreFor(
  data: GamesSummaryResponse | undefined,
  gameKey: 'snake' | 'tetris',
) {
  const game = data?.games.find((item) => item.game_key === gameKey);

  return game?.leaderboard[0]?.score ?? null;
}
