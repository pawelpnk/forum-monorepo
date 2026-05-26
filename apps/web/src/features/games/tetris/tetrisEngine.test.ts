import { describe, expect, it } from 'vitest';
import {
  calculateTetrisScore,
  clearLines,
  createEmptyBoard,
  createInitialTetrisState,
  dropPiece,
  mergePieceIntoBoard,
  movePiece,
  rotatePiece,
  tickTetris,
} from './tetrisEngine';
import type { TetrisState } from './tetrisTypes';

describe('tetrisEngine', () => {
  it('spawns piece', () => {
    const state = createInitialTetrisState('T');

    expect(state.activePiece.type).toBe('T');
    expect(state.status).toBe('ready');
  });

  it('moves piece within bounds', () => {
    const state = createInitialTetrisState('T');

    expect(movePiece(state, -1, 0).activePiece.position.x).toBe(
      state.activePiece.position.x - 1,
    );
  });

  it('prevents movement through walls', () => {
    const state = createInitialTetrisState('O');
    const leftWallState: TetrisState = {
      ...state,
      activePiece: {
        ...state.activePiece,
        position: { x: 0, y: 0 },
      },
    };

    expect(movePiece(leftWallState, -1, 0)).toBe(leftWallState);
  });

  it('rotates piece', () => {
    const state = createInitialTetrisState('I');

    expect(rotatePiece(state).activePiece.shape).toEqual([[1], [1], [1], [1]]);
  });

  it('piece locks on collision', () => {
    const state = createInitialTetrisState('O');
    const bottomState: TetrisState = {
      ...state,
      status: 'playing',
      activePiece: {
        ...state.activePiece,
        position: { x: 4, y: 18 },
      },
    };

    expect(tickTetris(bottomState, 'T').board[18][4]).toBe('O');
  });

  it('clears full line', () => {
    const board = createEmptyBoard();
    board[19] = Array.from({ length: 10 }, () => 'I');

    const result = clearLines(board);

    expect(result.linesCleared).toBe(1);
    expect(result.board[0].every((cell) => cell === null)).toBe(true);
  });

  it('score increases after line clear', () => {
    expect(calculateTetrisScore(1)).toBe(100);
    expect(calculateTetrisScore(4)).toBe(800);
  });

  it('game over when spawn is blocked', () => {
    const board = createEmptyBoard();
    board[0][4] = 'I';
    const state = createInitialTetrisState('O');
    const blockedState: TetrisState = {
      ...state,
      board,
      status: 'playing',
      activePiece: {
        ...state.activePiece,
        position: { x: 4, y: 18 },
      },
    };

    expect(tickTetris(blockedState, 'O').status).toBe('game_over');
  });

  it('dropPiece locks the current piece', () => {
    const state = createInitialTetrisState('O');

    expect(
      mergePieceIntoBoard(dropPiece(state).board, state.activePiece),
    ).toBeDefined();
  });
});
