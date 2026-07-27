import type { TetrisCell, TetrisState } from './tetrisTypes';
import { landingPieceForState } from './tetrisEngine';

export type TetrisBoardCell = TetrisCell | 'active' | 'ghost';

type BoardViewOptions = {
  showGhost?: boolean;
};

export function boardWithActivePiece(
  state: TetrisState,
  { showGhost = false }: BoardViewOptions = {},
): TetrisBoardCell[][] {
  const board: TetrisBoardCell[][] = state.board.map((row) => [...row]);

  if (showGhost && state.status !== 'game_over') {
    overlayPiece(board, state, 'ghost');
  }

  overlayPiece(board, state, 'active');

  return board;
}

function overlayPiece(
  board: TetrisBoardCell[][],
  state: TetrisState,
  cellType: 'active' | 'ghost',
) {
  const piece =
    cellType === 'ghost' ? landingPieceForState(state) : state.activePiece;

  piece.shape.forEach((row, y) => {
    row.forEach((cell, x) => {
      if (!cell) return;

      const boardY = piece.position.y + y;
      const boardX = piece.position.x + x;
      if (board[boardY]) board[boardY][boardX] = cellType;
    });
  });
}
