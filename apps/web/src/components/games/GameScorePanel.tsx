import type { GamePersonalBest } from '@forum/shared';
import { Card } from '../../ui/primitives/card/Card';
import {
  panelClass,
  labelClass,
  valueClass,
  smallValueClass,
} from '../../styles/games/GameScorePanel';

type Props = {
  score: number;
  personalBest: GamePersonalBest | null;
};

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
