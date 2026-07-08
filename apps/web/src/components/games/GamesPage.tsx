import { GameCard } from './GameCard';
import { useGamesSummary } from '../../hooks/queries/games/useGamesSummary';
import { Card } from '../../ui/primitives/card/Card';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { topScoreFor } from '../../utils/games/topScoreFor';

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
  const breakoutTopScore = topScoreFor(summary.data, 'breakout');
  const dxBallTopScore = topScoreFor(summary.data, 'dx_ball');
  const dinoRunnerTopScore = topScoreFor(summary.data, 'dino_runner');
  const twentyFortyEightTopScore = topScoreFor(
    summary.data,
    'twenty_forty_eight',
  );
  const minesweeperTopScore = topScoreFor(summary.data, 'minesweeper_easy');
  const spiderSolitaireTopScore = topScoreFor(
    summary.data,
    'spider_solitaire_easy',
  );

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
        <GameCard
          gameKey="breakout"
          title="Breakout"
          description="Bounce through classic brick walls and catch falling power-ups."
          topScore={breakoutTopScore}
        />
        <GameCard
          gameKey="dx_ball"
          title="DX-Ball"
          description="Clear arcade-style brick boards with faster drops and sharper layouts."
          topScore={dxBallTopScore}
        />
        <GameCard
          gameKey="dino_runner"
          title="Dino Runner"
          description="Jump, duck, and dodge hazards as the runner keeps getting faster."
          topScore={dinoRunnerTopScore}
        />
        <GameCard
          gameKey="twenty_forty_eight"
          title="2048"
          description="Slide matching tiles, merge numbers, and build toward 2048."
          topScore={twentyFortyEightTopScore}
        />
        <GameCard
          gameKey="minesweeper"
          title="Minesweeper"
          description="Reveal the board, mark mines, and clear every safe cell."
          topScore={minesweeperTopScore}
        />
        <GameCard
          gameKey="spider_solitaire"
          title="Spider Solitaire"
          description="Clear same-suit runs, complete boards, and push a long run."
          topScore={spiderSolitaireTopScore}
        />
      </div>
    </section>
  );
}
