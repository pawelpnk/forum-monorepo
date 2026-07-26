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

const SCORE_LABEL = 'Score';
const PERSONAL_BEST_LABEL = 'Personal best';
const RANK_LABEL = 'rank';
const SIGN_IN_TO_SUBMIT_SCORE_LABEL = 'Sign in and submit a score';

export function GameScorePanel({ score, personalBest }: Props) {
  const personalBestLabel = personalBest
    ? `${personalBest.score} · ${RANK_LABEL} ${personalBest.rank}`
    : SIGN_IN_TO_SUBMIT_SCORE_LABEL;

  return (
    <Card className={panelClass}>
      <div>
        <div className={labelClass}>{SCORE_LABEL}</div>
        <div className={valueClass}>{score}</div>
      </div>
      <div>
        <div className={labelClass}>{PERSONAL_BEST_LABEL}</div>
        <div className={smallValueClass}>{personalBestLabel}</div>
      </div>
    </Card>
  );
}
