import type { SnakeCellKind, SnakePosition, SnakeState } from './snakeTypes';

export type SnakeBoardCell = {
  position: SnakePosition;
  kind: SnakeCellKind;
};

export function boardCells(state: SnakeState): SnakeBoardCell[] {
  const cells: SnakeBoardCell[] = [];

  for (let y = 0; y < state.boardHeight; y += 1) {
    for (let x = 0; x < state.boardWidth; x += 1) {
      const position = { x, y };
      const kind = cellKind(state, position);
      cells.push({ position, kind });
    }
  }

  return cells;
}

export function cellKind(
  state: SnakeState,
  position: SnakePosition,
): SnakeBoardCell['kind'] {
  const isSnake = state.snake.some(
    (segment) => segment.x === position.x && segment.y === position.y,
  );
  if (isSnake) return 'snake';
  if (state.food.x === position.x && state.food.y === position.y) return 'food';

  return 'empty';
}
