import { Link } from '@tanstack/react-router';
import type { GameKey } from '@forum/shared';
import { Card } from '../../ui/primitives/card/Card';

type GameRouteKey = GameKey | 'minesweeper' | 'spider_solitaire';

type Props = {
  gameKey: GameRouteKey;
  title: string;
  description: string;
  topScore?: number | null;
};

const cardClass = 'flex h-full flex-col justify-between gap-4 p-5';
const titleClass = 'text-lg font-semibold text-zinc-950 dark:text-zinc-50';
const descriptionClass = 'text-sm text-zinc-600 dark:text-zinc-400';
const scoreClass = 'text-sm font-medium text-zinc-700 dark:text-zinc-300';
const linkClass =
  'inline-flex w-full justify-center rounded-md bg-zinc-950 px-3 py-2 text-sm font-medium text-zinc-100 transition hover:bg-black sm:w-24 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white';

const gameRoutes: Record<
  GameRouteKey,
  | '/games/snake'
  | '/games/tetris'
  | '/games/breakout'
  | '/games/dx-ball'
  | '/games/dino-runner'
  | '/games/2048'
  | '/games/minesweeper'
  | '/games/spider-solitaire'
> = {
  snake: '/games/snake',
  tetris: '/games/tetris',
  breakout: '/games/breakout',
  dx_ball: '/games/dx-ball',
  dino_runner: '/games/dino-runner',
  twenty_forty_eight: '/games/2048',
  minesweeper_easy: '/games/minesweeper',
  minesweeper_medium: '/games/minesweeper',
  minesweeper_hard: '/games/minesweeper',
  minesweeper: '/games/minesweeper',
  spider_solitaire_easy: '/games/spider-solitaire',
  spider_solitaire_medium: '/games/spider-solitaire',
  spider_solitaire_hard: '/games/spider-solitaire',
  spider_solitaire: '/games/spider-solitaire',
};

export function GameCard({ gameKey, title, description, topScore }: Props) {
  const route = gameRoutes[gameKey];

  return (
    <Card className={cardClass}>
      <div>
        <h2 className={titleClass}>{title}</h2>
        <p className={descriptionClass}>{description}</p>
      </div>
      <div className={scoreClass}>Top score: {topScore ?? 'No scores yet'}</div>
      <Link to={route} className={linkClass}>
        Play
      </Link>
    </Card>
  );
}
