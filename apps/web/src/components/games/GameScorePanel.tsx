import type { GamePersonalBest } from '@forum/shared';
import { Card } from '../../ui/primitives/card/Card';

type Props = {
  score: number;
  personalBest: GamePersonalBest | null;
};

const panelClass = 'grid gap-3 p-4 sm:grid-cols-2';
const labelClass =
  'text-xs uppercase tracking-wide text-zinc-500 dark:text-zinc-400';
const valueClass = 'text-2xl font-semibold text-zinc-950 dark:text-zinc-50';
const smallValueClass = 'text-sm font-medium text-zinc-700 dark:text-zinc-300';

export function GameScorePanel({ score, personalBest }: Props) {
  return (
    <Card className={panelClass}>
      <div>
        <div className={labelClass}>Score</div>
        <div className={valueClass}>{score}</div>
      </div>
      <div>
        <div className={labelClass}>Personal best</div>
        <div className={smallValueClass}>
          {personalBest
            ? `${personalBest.score} · rank ${personalBest.rank}`
            : 'Sign in and submit a score'}
        </div>
      </div>
    </Card>
  );
}
