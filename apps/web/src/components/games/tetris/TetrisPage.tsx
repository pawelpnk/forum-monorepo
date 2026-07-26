import { GameSessionPage } from '../GameSessionPage';
import { TetrisGame } from './TetrisGame';

const TETRIS_TITLE = 'Tetris';
const TETRIS_SUBTITLE =
  'Arrow keys move and rotate. Space drops the active piece.';

export function TetrisPage() {
  return (
    <GameSessionPage
      gameKey="tetris"
      title={TETRIS_TITLE}
      subtitle={TETRIS_SUBTITLE}
      GameComponent={TetrisGame}
    />
  );
}
