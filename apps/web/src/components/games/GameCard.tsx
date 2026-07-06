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

export function GameCard({ gameKey, title, description, topScore }: Props) {
  const route = gameKey === 'snake' ? '/games/snake' : '/games/tetris';

  return (
    <Card className={cardClass}>
      <div>
        <h2 className={titleClass}>{title}</h2>
        <p className={descriptionClass}>{description}</p>
      </div>
      <div className={scoreClass}>Top score: {topScore ?? 'No scores yet'}</div>
      <Link to={route} className={linkClass}>
        Play {title}
      </Link>
    </Card>
  );
}
