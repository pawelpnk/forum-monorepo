import type { TetrisCell, TetrisState } from './tetrisTypes';

export type TetrisBoardViewCell = TetrisCell | 'active';

export function boardWithActivePiece(
  state: TetrisState,
): TetrisBoardViewCell[][] {
  const board: TetrisBoardViewCell[][] = state.board.map((row) => [...row]);

  state.activePiece.shape.forEach((row, y) => {
    row.forEach((cell, x) => {
      if (!cell) return;

      const boardY = state.activePiece.position.y + y;
      const boardX = state.activePiece.position.x + x;
      if (board[boardY]) board[boardY][boardX] = 'active';
    });
  });

  return board;
}
