export type TetrisCell = string | null;

export type TetrisPieceType = 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L';

export type TetrisPosition = {
  x: number;
  y: number;
};

export type TetrisPiece = {
  type: TetrisPieceType;
  shape: number[][];
  position: TetrisPosition;
};

export type TetrisStatus = 'ready' | 'playing' | 'paused' | 'game_over';

export type TetrisState = {
  board: TetrisCell[][];
  activePiece: TetrisPiece;
  nextPiece: TetrisPiece;
  score: number;
  lines: number;
  level: number;
  status: TetrisStatus;
};
