import { describe, expect, it } from 'vitest';
import {
  createInitialMinesweeperState,
  createMinesweeperStateWithMines,
  revealMinesweeperCell,
  scoreMinesweeperResult,
  toggleMinesweeperFlag,
} from './minesweeperEngine';
import type { MinesweeperDifficultyConfig } from './minesweeperEngine';

const smallConfig: MinesweeperDifficultyConfig = {
  key: 'easy',
  label: 'Test',
  width: 3,
  height: 3,
  mineCount: 1,
  scoreBase: 100,
};

describe('minesweeperEngine', () => {
  it('creates an initial board with hidden cells and no placed mines', () => {
    const state = createInitialMinesweeperState('easy');

    expect(state.minesPlaced).toBe(false);
    expect(state.cells.flat().every((cell) => !cell.revealed)).toBe(true);
  });

  it('keeps the first revealed cell safe', () => {
    const state = createInitialMinesweeperState('easy');
    const next = revealMinesweeperCell(state, 0, 0, () => 0);

    expect(next.cells[0][0]).toMatchObject({
      hasMine: false,
      revealed: true,
    });
    expect(next.status).toBe('playing');
  });

  it('reveals a numbered cell', () => {
    const state = createMinesweeperStateWithMines(smallConfig, [
      { x: 0, y: 0 },
    ]);
    const next = revealMinesweeperCell(state, 1, 0);

    expect(next.cells[0][1]).toMatchObject({
      revealed: true,
      neighboringMines: 1,
    });
  });

  it('flood-reveals connected empty cells', () => {
    const state = createMinesweeperStateWithMines(smallConfig, [
      { x: 2, y: 2 },
    ]);
    const next = revealMinesweeperCell(state, 0, 0);

    expect(next.revealedCount).toBeGreaterThan(1);
    expect(next.cells[0][0].revealed).toBe(true);
  });

  it('toggles flags without revealing cells', () => {
    const state = createInitialMinesweeperState('easy');
    const flagged = toggleMinesweeperFlag(state, 1, 1);
    const unflagged = toggleMinesweeperFlag(flagged, 1, 1);

    expect(flagged.cells[1][1]).toMatchObject({
      flagged: true,
      revealed: false,
    });
    expect(flagged.flagsUsed).toBe(1);
    expect(unflagged.cells[1][1].flagged).toBe(false);
    expect(unflagged.flagsUsed).toBe(0);
  });

  it('ends the game when a placed mine is revealed', () => {
    const state = createMinesweeperStateWithMines(smallConfig, [
      { x: 0, y: 0 },
    ]);
    const next = revealMinesweeperCell(state, 0, 0);

    expect(next.status).toBe('lost');
    expect(next.cells[0][0]).toMatchObject({
      hasMine: true,
      revealed: true,
    });
  });

  it('wins when all non-mine cells are revealed', () => {
    const config: MinesweeperDifficultyConfig = {
      ...smallConfig,
      width: 2,
      height: 2,
    };
    const state = createMinesweeperStateWithMines(config, [{ x: 0, y: 0 }]);
    const first = revealMinesweeperCell(state, 1, 0);
    const second = revealMinesweeperCell(first, 0, 1);
    const third = revealMinesweeperCell(second, 1, 1);

    expect(third.status).toBe('won');
    expect(third.revealedCount).toBe(3);
  });

  it('scores wins with a higher-is-better time conversion', () => {
    const config: MinesweeperDifficultyConfig = {
      ...smallConfig,
      width: 2,
      height: 2,
    };
    const state = createMinesweeperStateWithMines(config, [{ x: 0, y: 0 }]);
    const won = revealMinesweeperCell(
      revealMinesweeperCell(revealMinesweeperCell(state, 1, 0), 0, 1),
      1,
      1,
    );

    expect(scoreMinesweeperResult(won, 15)).toBe(9985);
  });
});
