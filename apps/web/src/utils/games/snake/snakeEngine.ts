import type { SnakeDirection, SnakePosition, SnakeState } from './snakeTypes';

const defaultBoardSize = 20;
const foodScore = 10;

export function createInitialSnakeState(
  boardWidth = defaultBoardSize,
  boardHeight = defaultBoardSize,
): SnakeState {
  const center = {
    x: Math.floor(boardWidth / 2),
    y: Math.floor(boardHeight / 2),
  };
  const snake = [
    center,
    { x: center.x - 1, y: center.y },
    { x: center.x - 2, y: center.y },
  ];

  return {
    boardWidth,
    boardHeight,
    snake,
    direction: 'right',
    nextDirection: 'right',
    food: spawnFood(boardWidth, boardHeight, snake),
    score: 0,
    status: 'ready',
  };
}

export function changeDirection(
  state: SnakeState,
  direction: SnakeDirection,
): SnakeState {
  if (oppositeDirections(state.direction, direction)) return state;

  return {
    ...state,
    nextDirection: direction,
    status: state.status === 'ready' ? 'playing' : state.status,
  };
}

export function nextSnakeState(
  state: SnakeState,
  foodSpawner = spawnFood,
): SnakeState {
  if (state.status === 'paused' || state.status === 'game_over') return state;

  const direction = state.nextDirection;
  const nextHead = moveHead(state.snake[0], direction);
  const eatingFood = samePosition(nextHead, state.food);
  const bodyForCollision = eatingFood ? state.snake : state.snake.slice(0, -1);

  if (
    isWallCollision(nextHead, state.boardWidth, state.boardHeight) ||
    isSnakeCollision(nextHead, bodyForCollision)
  ) {
    return {
      ...state,
      direction,
      status: 'game_over',
    };
  }

  const snake = eatingFood
    ? [nextHead, ...state.snake]
    : [nextHead, ...state.snake.slice(0, -1)];

  return {
    ...state,
    snake,
    direction,
    food: eatingFood
      ? foodSpawner(state.boardWidth, state.boardHeight, snake)
      : state.food,
    score: eatingFood ? calculateSnakeScore(state.score) : state.score,
    status: 'playing',
  };
}

export function spawnFood(
  boardWidth: number,
  boardHeight: number,
  snake: SnakePosition[],
): SnakePosition {
  const availableCells: SnakePosition[] = [];

  for (let y = 0; y < boardHeight; y += 1) {
    for (let x = 0; x < boardWidth; x += 1) {
      const position = { x, y };
      if (!isSnakeCollision(position, snake)) availableCells.push(position);
    }
  }

  const index = Math.floor(Math.random() * availableCells.length);

  return availableCells[index] ?? { x: 0, y: 0 };
}

export function isCollision(state: SnakeState): boolean {
  const [head, ...body] = state.snake;

  return (
    isWallCollision(head, state.boardWidth, state.boardHeight) ||
    isSnakeCollision(head, body)
  );
}

export function calculateSnakeScore(currentScore: number): number {
  return currentScore + foodScore;
}

function moveHead(
  head: SnakePosition,
  direction: SnakeDirection,
): SnakePosition {
  if (direction === 'up') return { x: head.x, y: head.y - 1 };
  if (direction === 'down') return { x: head.x, y: head.y + 1 };
  if (direction === 'left') return { x: head.x - 1, y: head.y };

  return { x: head.x + 1, y: head.y };
}

function oppositeDirections(
  currentDirection: SnakeDirection,
  nextDirection: SnakeDirection,
) {
  return (
    (currentDirection === 'up' && nextDirection === 'down') ||
    (currentDirection === 'down' && nextDirection === 'up') ||
    (currentDirection === 'left' && nextDirection === 'right') ||
    (currentDirection === 'right' && nextDirection === 'left')
  );
}

function isWallCollision(
  position: SnakePosition,
  boardWidth: number,
  boardHeight: number,
) {
  return (
    position.x < 0 ||
    position.y < 0 ||
    position.x >= boardWidth ||
    position.y >= boardHeight
  );
}

function isSnakeCollision(position: SnakePosition, snake: SnakePosition[]) {
  return snake.some((segment) => samePosition(segment, position));
}

function samePosition(first: SnakePosition, second: SnakePosition) {
  return first.x === second.x && first.y === second.y;
}
