import { describe, expect, it } from 'vitest';
import { createEmptyBoard, createInitialTetrisState } from './tetrisEngine';
import { boardWithActivePiece } from './tetrisBoardView';
import type { TetrisState } from './tetrisTypes';

describe('tetrisBoardView', () => {
  it('overlays active piece', () => {
    const state = createInitialTetrisState('O');

    const board = boardWithActivePiece(state);

    expect(board[0][4]).toBe('active');
    expect(board[0][5]).toBe('active');
    expect(board[1][4]).toBe('active');
    expect(board[1][5]).toBe('active');
  });

  it('keeps existing filled cells', () => {
    const board = createEmptyBoard();
    board[19][0] = 'I';
    const state: TetrisState = {
      ...createInitialTetrisState('O'),
      board,
    };

    expect(boardWithActivePiece(state)[19][0]).toBe('I');
  });

  it('does not mutate original state board', () => {
    const state = createInitialTetrisState('O');

    boardWithActivePiece(state);

    expect(state.board[0][4]).toBeNull();
  });

  it('ignores empty cells in piece shape', () => {
    const state = createInitialTetrisState('T');

    const board = boardWithActivePiece(state);

    expect(board[0][3]).toBeNull();
    expect(board[0][4]).toBe('active');
    expect(board[0][5]).toBeNull();
  });
});
