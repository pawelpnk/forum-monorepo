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

  it('overlays ghost piece when enabled', () => {
    const state = createInitialTetrisState('O');

    const board = boardWithActivePiece(state, { showGhost: true });

    expect(board[18][4]).toBe('ghost');
    expect(board[18][5]).toBe('ghost');
    expect(board[19][4]).toBe('ghost');
    expect(board[19][5]).toBe('ghost');
  });

  it('renders active piece above ghost piece', () => {
    const state: TetrisState = {
      ...createInitialTetrisState('O'),
      activePiece: {
        ...createInitialTetrisState('O').activePiece,
        position: { x: 4, y: 18 },
      },
    };

    const board = boardWithActivePiece(state, { showGhost: true });

    expect(board[18][4]).toBe('active');
    expect(board[19][5]).toBe('active');
  });

  it('does not mutate original state board', () => {
    const state = createInitialTetrisState('O');

    boardWithActivePiece(state);

    expect(state.board[0][4]).toBeNull();
  });

  it('does not mutate original state when ghost piece renders', () => {
    const state = createInitialTetrisState('O');

    boardWithActivePiece(state, { showGhost: true });

    expect(state.activePiece.position).toEqual({ x: 4, y: 0 });
    expect(state.board[18][4]).toBeNull();
  });

  it('does not render ghost piece after game over', () => {
    const state: TetrisState = {
      ...createInitialTetrisState('O'),
      status: 'game_over',
    };

    const board = boardWithActivePiece(state, { showGhost: true });

    expect(board.flat()).not.toContain('ghost');
  });

  it('ignores empty cells in piece shape', () => {
    const state = createInitialTetrisState('T');

    const board = boardWithActivePiece(state);

    expect(board[0][3]).toBeNull();
    expect(board[0][4]).toBe('active');
    expect(board[0][5]).toBeNull();
  });
});
