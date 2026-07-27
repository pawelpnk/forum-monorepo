import { tetrisPieces, tetrisPieceTypes } from './tetrisPieces';
import type {
  TetrisCell,
  TetrisPiece,
  TetrisPieceType,
  TetrisState,
} from './tetrisTypes';

export const tetrisBoardWidth = 10;
export const tetrisBoardHeight = 20;

export function createEmptyBoard(): TetrisCell[][] {
  return Array.from({ length: tetrisBoardHeight }, () =>
    Array.from({ length: tetrisBoardWidth }, () => null),
  );
}

export function createInitialTetrisState(
  pieceType: TetrisPieceType = randomPieceType(),
  nextPieceType: TetrisPieceType = randomPieceType(),
): TetrisState {
  const board = createEmptyBoard();
  const activePiece = createPiece(pieceType);
  const nextPiece = createPiece(nextPieceType);

  return {
    board,
    activePiece,
    nextPiece,
    score: 0,
    lines: 0,
    level: 1,
    status: canPlacePiece(board, activePiece) ? 'ready' : 'game_over',
  };
}

export function movePiece(
  state: TetrisState,
  deltaX: number,
  deltaY: number,
): TetrisState {
  if (!canControlActivePiece(state)) return state;

  const activePiece = {
    ...state.activePiece,
    position: {
      x: state.activePiece.position.x + deltaX,
      y: state.activePiece.position.y + deltaY,
    },
  };

  if (!canPlacePiece(state.board, activePiece)) return state;

  return {
    ...state,
    activePiece,
    status: state.status === 'ready' ? 'playing' : state.status,
  };
}

export function rotatePiece(state: TetrisState): TetrisState {
  if (!canControlActivePiece(state)) return state;

  const activePiece = {
    ...state.activePiece,
    shape: rotateShape(state.activePiece.shape),
  };

  if (!canPlacePiece(state.board, activePiece)) return state;

  return {
    ...state,
    activePiece,
    status: state.status === 'ready' ? 'playing' : state.status,
  };
}

export function dropPiece(
  state: TetrisState,
  nextPieceType: TetrisPieceType = randomPieceType(),
): TetrisState {
  if (!canControlActivePiece(state)) return state;

  let nextState = state;
  let movedState = movePiece(nextState, 0, 1);

  while (movedState !== nextState) {
    nextState = movedState;
    movedState = movePiece(nextState, 0, 1);
  }

  return tickTetris(nextState, nextPieceType);
}

export function tickTetris(
  state: TetrisState,
  nextPieceType: TetrisPieceType = randomPieceType(),
): TetrisState {
  if (state.status === 'paused' || state.status === 'game_over') return state;

  const movedState = movePiece(state, 0, 1);
  if (movedState !== state) return { ...movedState, status: 'playing' };

  const mergedBoard = mergePieceIntoBoard(state.board, state.activePiece);
  const cleared = clearLines(mergedBoard);
  const activePiece = clonePiece(state.nextPiece);
  const nextPiece = createPiece(nextPieceType);
  const status = canPlacePiece(cleared.board, activePiece)
    ? 'playing'
    : 'game_over';

  return {
    board: cleared.board,
    activePiece,
    nextPiece,
    score: state.score + calculateTetrisScore(cleared.linesCleared),
    lines: state.lines + cleared.linesCleared,
    level: Math.floor((state.lines + cleared.linesCleared) / 10) + 1,
    status,
  };
}

export function mergePieceIntoBoard(
  board: TetrisCell[][],
  piece: TetrisPiece,
): TetrisCell[][] {
  const nextBoard = board.map((row) => [...row]);

  piece.shape.forEach((row, y) => {
    row.forEach((cell, x) => {
      if (!cell) return;

      const boardY = piece.position.y + y;
      const boardX = piece.position.x + x;
      if (nextBoard[boardY]) nextBoard[boardY][boardX] = piece.type;
    });
  });

  return nextBoard;
}

export function clearLines(board: TetrisCell[][]): {
  board: TetrisCell[][];
  linesCleared: number;
} {
  const remainingRows = board.filter((row) =>
    row.some((cell) => cell === null),
  );
  const linesCleared = board.length - remainingRows.length;
  const emptyRows = Array.from({ length: linesCleared }, () =>
    Array.from({ length: tetrisBoardWidth }, () => null),
  );

  return {
    board: [...emptyRows, ...remainingRows],
    linesCleared,
  };
}

export function calculateTetrisScore(linesCleared: number): number {
  const scores = [0, 100, 300, 500, 800];

  return scores[linesCleared] ?? linesCleared * 200;
}

export function isGameOver(state: TetrisState): boolean {
  return state.status === 'game_over';
}

export function landingPieceForState(state: TetrisState): TetrisPiece {
  let landingPiece = clonePiece(state.activePiece);
  let movedPiece = moveClonedPiece(landingPiece, 0, 1);

  while (canPlacePiece(state.board, movedPiece)) {
    landingPiece = movedPiece;
    movedPiece = moveClonedPiece(landingPiece, 0, 1);
  }

  return landingPiece;
}

function createPiece(type: TetrisPieceType): TetrisPiece {
  const shape = tetrisPieces[type].map((row) => [...row]);

  return {
    type,
    shape,
    position: {
      x: Math.floor((tetrisBoardWidth - shape[0].length) / 2),
      y: 0,
    },
  };
}

function clonePiece(piece: TetrisPiece): TetrisPiece {
  return {
    ...piece,
    shape: piece.shape.map((row) => [...row]),
    position: { ...piece.position },
  };
}

function moveClonedPiece(
  piece: TetrisPiece,
  deltaX: number,
  deltaY: number,
): TetrisPiece {
  return {
    ...piece,
    position: {
      x: piece.position.x + deltaX,
      y: piece.position.y + deltaY,
    },
  };
}

function canControlActivePiece(state: TetrisState): boolean {
  return state.status !== 'paused' && state.status !== 'game_over';
}

function canPlacePiece(board: TetrisCell[][], piece: TetrisPiece): boolean {
  return piece.shape.every((row, y) =>
    row.every((cell, x) => {
      if (!cell) return true;

      const boardX = piece.position.x + x;
      const boardY = piece.position.y + y;

      if (boardX < 0 || boardX >= tetrisBoardWidth) return false;
      if (boardY < 0 || boardY >= tetrisBoardHeight) return false;

      return board[boardY][boardX] === null;
    }),
  );
}

function rotateShape(shape: number[][]): number[][] {
  return shape[0].map((_cell, x) => shape.map((row) => row[x]).reverse());
}

function randomPieceType(): TetrisPieceType {
  const index = Math.floor(Math.random() * tetrisPieceTypes.length);

  return tetrisPieceTypes[index] ?? 'T';
}
