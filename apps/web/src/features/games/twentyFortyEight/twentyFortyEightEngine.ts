export type TwentyFortyEightDirection = 'up' | 'down' | 'left' | 'right';

export type TwentyFortyEightStatus = 'ready' | 'playing' | 'game_over';

export type TwentyFortyEightBoard = number[][];

export type TwentyFortyEightState = {
  board: TwentyFortyEightBoard;
  score: number;
  moves: number;
  status: TwentyFortyEightStatus;
  hasWon: boolean;
};

type Position = {
  x: number;
  y: number;
};

const boardSize = 4;
const winningTile = 2048;

export function createInitialTwentyFortyEightState(
  random: () => number = Math.random,
): TwentyFortyEightState {
  const state: TwentyFortyEightState = {
    board: createEmptyBoard(),
    score: 0,
    moves: 0,
    status: 'ready',
    hasWon: false,
  };

  return spawnRandomTile(spawnRandomTile(state, random), random);
}

export function moveTwentyFortyEight(
  state: TwentyFortyEightState,
  direction: TwentyFortyEightDirection,
  random: () => number = Math.random,
): TwentyFortyEightState {
  if (state.status === 'game_over') return state;

  const move = moveBoard(state.board, direction);
  if (!move.moved) return state;

  const withScore: TwentyFortyEightState = {
    ...state,
    board: move.board,
    score: state.score + move.scoreDelta,
    moves: state.moves + 1,
    status: 'playing',
  };
  const withTile = spawnRandomTile(withScore, random);
  const hasWon = state.hasWon || boardHasTile(withTile.board, winningTile);

  return {
    ...withTile,
    hasWon,
    status: canMove(withTile.board) ? withTile.status : 'game_over',
  };
}

export function canMove(board: TwentyFortyEightBoard): boolean {
  if (availablePositions(board).length > 0) return true;

  for (let y = 0; y < boardSize; y += 1) {
    for (let x = 0; x < boardSize; x += 1) {
      const value = board[y][x];
      if (board[y][x + 1] === value || board[y + 1]?.[x] === value) {
        return true;
      }
    }
  }

  return false;
}

export function maxTileForBoard(board: TwentyFortyEightBoard): number {
  return Math.max(...board.flat());
}

export function moveBoard(
  board: TwentyFortyEightBoard,
  direction: TwentyFortyEightDirection,
): {
  board: TwentyFortyEightBoard;
  moved: boolean;
  scoreDelta: number;
} {
  const nextBoard = createEmptyBoard();
  let moved = false;
  let scoreDelta = 0;

  for (let index = 0; index < boardSize; index += 1) {
    const line = lineForDirection(board, direction, index);
    const result = slideLine(line);
    scoreDelta += result.scoreDelta;

    if (!linesEqual(line, result.line)) moved = true;
    writeLine(nextBoard, direction, index, result.line);
  }

  return { board: nextBoard, moved, scoreDelta };
}

function slideLine(line: number[]) {
  const compacted = line.filter((value) => value > 0);
  const merged: number[] = [];
  let scoreDelta = 0;

  for (let index = 0; index < compacted.length; index += 1) {
    const value = compacted[index];

    if (value === compacted[index + 1]) {
      const mergedValue = value * 2;
      merged.push(mergedValue);
      scoreDelta += mergedValue;
      index += 1;
    } else {
      merged.push(value);
    }
  }

  while (merged.length < boardSize) merged.push(0);

  return { line: merged, scoreDelta };
}

function spawnRandomTile(
  state: TwentyFortyEightState,
  random: () => number,
): TwentyFortyEightState {
  const positions = availablePositions(state.board);
  if (positions.length === 0) return state;

  const position = positions[Math.floor(random() * positions.length)];
  const value = random() < 0.9 ? 2 : 4;
  const board = cloneBoard(state.board);
  board[position.y][position.x] = value;

  return { ...state, board };
}

function availablePositions(board: TwentyFortyEightBoard): Position[] {
  return board.flatMap((row, y) =>
    row.flatMap((value, x) => (value === 0 ? [{ x, y }] : [])),
  );
}

function boardHasTile(board: TwentyFortyEightBoard, tile: number): boolean {
  return board.some((row) => row.some((value) => value >= tile));
}

function createEmptyBoard(): TwentyFortyEightBoard {
  return Array.from({ length: boardSize }, () => Array(boardSize).fill(0));
}

function cloneBoard(board: TwentyFortyEightBoard): TwentyFortyEightBoard {
  return board.map((row) => [...row]);
}

function lineForDirection(
  board: TwentyFortyEightBoard,
  direction: TwentyFortyEightDirection,
  index: number,
): number[] {
  if (direction === 'left') return [...board[index]];
  if (direction === 'right') return [...board[index]].reverse();

  const line = board.map((row) => row[index]);
  return direction === 'up' ? line : line.reverse();
}

function writeLine(
  board: TwentyFortyEightBoard,
  direction: TwentyFortyEightDirection,
  index: number,
  line: number[],
) {
  const values =
    direction === 'right' || direction === 'down' ? [...line].reverse() : line;

  if (direction === 'left' || direction === 'right') {
    board[index] = values;
    return;
  }

  values.forEach((value, y) => {
    board[y][index] = value;
  });
}

function linesEqual(first: number[], second: number[]): boolean {
  return first.every((value, index) => value === second[index]);
}
