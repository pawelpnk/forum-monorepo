import { describe, expect, it } from 'vitest';
import {
  changeDirection,
  createInitialSnakeState,
  nextSnakeState,
  spawnFood,
} from './snakeEngine';
import type { SnakeState } from './snakeTypes';

describe('snakeEngine', () => {
  it('creates initial state', () => {
    const state = createInitialSnakeState(20, 20);

    expect(state.snake).toHaveLength(3);
    expect(state.score).toBe(0);
    expect(state.status).toBe('ready');
  });

  it('moves snake forward', () => {
    const state = createInitialSnakeState(20, 20);

    const nextState = nextSnakeState({ ...state, status: 'playing' });

    expect(nextState.snake[0].x).toBe(state.snake[0].x + 1);
  });

  it('does not reverse direction directly', () => {
    const state = createInitialSnakeState(20, 20);

    expect(changeDirection(state, 'left').nextDirection).toBe('right');
  });

  it('eating food increases length and score', () => {
    const state: SnakeState = {
      ...createInitialSnakeState(20, 20),
      status: 'playing',
      food: { x: 11, y: 10 },
    };

    const nextState = nextSnakeState(state, () => ({ x: 0, y: 0 }));

    expect(nextState.snake).toHaveLength(state.snake.length + 1);
    expect(nextState.score).toBe(10);
  });

  it('wall collision ends game', () => {
    const state: SnakeState = {
      ...createInitialSnakeState(20, 20),
      status: 'playing',
      snake: [
        { x: 19, y: 10 },
        { x: 18, y: 10 },
      ],
    };

    expect(nextSnakeState(state).status).toBe('game_over');
  });

  it('self collision ends game', () => {
    const state: SnakeState = {
      ...createInitialSnakeState(20, 20),
      status: 'playing',
      direction: 'down',
      nextDirection: 'down',
      snake: [
        { x: 5, y: 5 },
        { x: 5, y: 6 },
        { x: 4, y: 6 },
        { x: 4, y: 5 },
      ],
    };

    expect(nextSnakeState(state).status).toBe('game_over');
  });

  it('food does not spawn on snake', () => {
    const snake = [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 0, y: 1 },
    ];

    expect(spawnFood(2, 2, snake)).toEqual({ x: 1, y: 1 });
  });
});
