import { describe, expect, it } from 'vitest';
import { createInitialSnakeState } from './snakeEngine';
import { boardCells, cellKind } from './snakeBoardView';
import type { SnakeState } from './snakeTypes';

describe('snakeBoardView', () => {
  it('returns a cell for every board position', () => {
    const state = createInitialSnakeState(4, 3);

    expect(boardCells(state)).toHaveLength(12);
  });

  it('returns snake for snake segment', () => {
    const state = createInitialSnakeState(20, 20);

    expect(cellKind(state, state.snake[0])).toBe('snake');
  });

  it('returns food for food position', () => {
    const state = createInitialSnakeState(20, 20);

    expect(cellKind(state, state.food)).toBe('food');
  });

  it('returns empty for empty position', () => {
    const state = createInitialSnakeState(20, 20);

    expect(cellKind(state, { x: 0, y: 0 })).toBe('empty');
  });

  it('keeps snake when food overlaps snake', () => {
    const baseState = createInitialSnakeState(20, 20);
    const state: SnakeState = {
      ...baseState,
      food: baseState.snake[0],
    };

    expect(cellKind(state, baseState.snake[0])).toBe('snake');
  });
});
