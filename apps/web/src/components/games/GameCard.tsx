import { Link } from '@tanstack/react-router';
import type { GameKey } from '@forum/shared';
import { Card } from '../../ui/primitives/card/Card';
import {
  cardClass,
  titleClass,
  descriptionClass,
  scoreClass,
  linkClass,
} from '../../styles/games/GameCard';

type Props = {
  gameKey: GameKey;
  title: string;
  description: string;
  topScore?: number | null;
};

const TOP_SCORE_LABEL = 'Top score';
const NO_SCORES_YET_LABEL = 'No scores yet';
const PLAY_GAME_PREFIX = 'Play';

export function GameCard({ gameKey, title, description, topScore }: Props) {
  const route = gameKey === 'snake' ? '/games/snake' : '/games/tetris';
  const topScoreLabel = `${TOP_SCORE_LABEL}: ${topScore ?? NO_SCORES_YET_LABEL}`;
  const playLabel = `${PLAY_GAME_PREFIX} ${title}`;

  return (
    <Card className={cardClass}>
      <div>
        <h2 className={titleClass}>{title}</h2>
        <p className={descriptionClass}>{description}</p>
      </div>
      <div className={scoreClass}>{topScoreLabel}</div>
      <Link to={route} className={linkClass}>
        {playLabel}
      </Link>
    </Card>
  );
}
