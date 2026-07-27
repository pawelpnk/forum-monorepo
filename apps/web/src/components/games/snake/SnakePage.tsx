import { GameSessionPage } from '../GameSessionPage';
import { SnakeGame } from './SnakeGame';

const SNAKE_TITLE = 'Snake';
const SNAKE_SUBTITLE = 'Arrow keys or WASD to move. Eat, grow, survive.';

export function SnakePage() {
  return (
    <GameSessionPage
      gameKey="snake"
      title={SNAKE_TITLE}
      subtitle={SNAKE_SUBTITLE}
      GameComponent={SnakeGame}
    />
  );
}
