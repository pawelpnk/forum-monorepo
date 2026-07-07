import { describe, expect, it } from 'vitest';
import {
  canMove,
  createInitialTwentyFortyEightState,
  moveTwentyFortyEight,
} from './twentyFortyEightEngine';
import type { TwentyFortyEightState } from './twentyFortyEightEngine';

describe('twentyFortyEightEngine', () => {
  it('creates an initial board with two tiles', () => {
    const state = createInitialTwentyFortyEightState(() => 0);

    expect(nonEmptyTiles(state)).toHaveLength(2);
  });

  it('merges equal values once per move and increases score', () => {
    const state = stateFromBoard([
      [2, 2, 2, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ]);

    const next = moveTwentyFortyEight(state, 'left', () => 0);

    expect(next.board[0]).toEqual([4, 2, 2, 0]);
    expect(next.score).toBe(4);
  });

  it('spawns a new tile after a valid move', () => {
    const state = stateFromBoard([
      [2, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ]);

    const next = moveTwentyFortyEight(state, 'right', () => 0);

    expect(nonEmptyTiles(next)).toHaveLength(2);
    expect(next.board[0][3]).toBe(2);
  });

  it('does not spawn a tile after an invalid move', () => {
    const state = stateFromBoard([
      [2, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ]);

    const next = moveTwentyFortyEight(state, 'left', () => 0);

    expect(next).toBe(state);
    expect(nonEmptyTiles(next)).toHaveLength(1);
  });

  it('detects game over when no moves remain', () => {
    const state = stateFromBoard([
      [2, 4, 2, 4],
      [4, 2, 4, 2],
      [2, 4, 2, 4],
      [2, 4, 2, 0],
    ]);
    const rolls = [0, 0.95];

    const next = moveTwentyFortyEight(state, 'right', () => rolls.shift() ?? 0);

    expect(canMove(next.board)).toBe(false);
    expect(next.status).toBe('game_over');
  });

  it('marks win state when a 2048 tile appears', () => {
    const state = stateFromBoard([
      [1024, 1024, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ]);

    const next = moveTwentyFortyEight(state, 'left', () => 0);

    expect(next.hasWon).toBe(true);
    expect(next.board[0][0]).toBe(2048);
  });
});

function stateFromBoard(board: number[][]): TwentyFortyEightState {
  return {
    board,
    score: 0,
    moves: 0,
    status: 'ready',
    hasWon: false,
  };
}

function nonEmptyTiles(state: TwentyFortyEightState) {
  return state.board.flat().filter((value) => value > 0);
}
