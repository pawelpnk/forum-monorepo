export type SnakeDirection = 'up' | 'down' | 'left' | 'right';

export type SnakeCellKind = 'empty' | 'snake' | 'food';

export type SnakePosition = {
  x: number;
  y: number;
};

export type SnakeStatus = 'ready' | 'playing' | 'paused' | 'game_over';

export type SnakeState = {
  boardWidth: number;
  boardHeight: number;
  snake: SnakePosition[];
  direction: SnakeDirection;
  nextDirection: SnakeDirection;
  food: SnakePosition;
  score: number;
  status: SnakeStatus;
};
