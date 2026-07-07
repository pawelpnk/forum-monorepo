export type MinesweeperDifficulty = 'easy' | 'medium' | 'hard';

export type MinesweeperStatus = 'ready' | 'playing' | 'won' | 'lost';

export type MinesweeperCell = {
  x: number;
  y: number;
  hasMine: boolean;
  revealed: boolean;
  flagged: boolean;
  neighboringMines: number;
};

export type MinesweeperDifficultyConfig = {
  key: MinesweeperDifficulty;
  label: string;
  width: number;
  height: number;
  mineCount: number;
  scoreBase: number;
};

export type MinesweeperState = {
  difficulty: MinesweeperDifficulty;
  width: number;
  height: number;
  mineCount: number;
  minesPlaced: boolean;
  status: MinesweeperStatus;
  cells: MinesweeperCell[][];
  revealedCount: number;
  flagsUsed: number;
};

type Position = {
  x: number;
  y: number;
};

export const minesweeperDifficulties: Record<
  MinesweeperDifficulty,
  MinesweeperDifficultyConfig
> = {
  easy: {
    key: 'easy',
    label: 'Easy',
    width: 9,
    height: 9,
    mineCount: 10,
    scoreBase: 10_000,
  },
  medium: {
    key: 'medium',
    label: 'Medium',
    width: 12,
    height: 12,
    mineCount: 24,
    scoreBase: 25_000,
  },
  hard: {
    key: 'hard',
    label: 'Hard',
    width: 16,
    height: 16,
    mineCount: 48,
    scoreBase: 55_000,
  },
};

export function createInitialMinesweeperState(
  difficulty: MinesweeperDifficulty = 'easy',
): MinesweeperState {
  return createMinesweeperState(minesweeperDifficulties[difficulty]);
}

export function createMinesweeperState(
  config: MinesweeperDifficultyConfig,
): MinesweeperState {
  return {
    difficulty: config.key,
    width: config.width,
    height: config.height,
    mineCount: config.mineCount,
    minesPlaced: false,
    status: 'ready',
    cells: createEmptyCells(config.width, config.height),
    revealedCount: 0,
    flagsUsed: 0,
  };
}

export function createMinesweeperStateWithMines(
  config: MinesweeperDifficultyConfig,
  minePositions: Position[],
): MinesweeperState {
  const cells = createEmptyCells(config.width, config.height);

  minePositions.forEach((position) => {
    cells[position.y][position.x] = {
      ...cells[position.y][position.x],
      hasMine: true,
    };
  });

  return {
    difficulty: config.key,
    width: config.width,
    height: config.height,
    mineCount: minePositions.length,
    minesPlaced: true,
    status: 'ready',
    cells: cellsWithNeighborCounts(cells),
    revealedCount: 0,
    flagsUsed: 0,
  };
}

export function revealMinesweeperCell(
  state: MinesweeperState,
  x: number,
  y: number,
  random: () => number = Math.random,
): MinesweeperState {
  if (state.status === 'won' || state.status === 'lost') return state;

  const cell = state.cells[y]?.[x];
  if (!cell || cell.revealed || cell.flagged) return state;

  const readyState = state.minesPlaced
    ? state
    : placeMinesForFirstReveal(state, { x, y }, random);
  const target = readyState.cells[y][x];

  if (target.hasMine) {
    return {
      ...readyState,
      status: 'lost',
      cells: readyState.cells.map((row) =>
        row.map((item) =>
          item.hasMine ? { ...item, revealed: true } : { ...item },
        ),
      ),
    };
  }

  const revealed = revealFromCell(readyState, x, y);
  const won =
    revealed.revealedCount >=
    revealed.width * revealed.height - revealed.mineCount;

  return {
    ...revealed,
    status: won ? 'won' : 'playing',
  };
}

export function toggleMinesweeperFlag(
  state: MinesweeperState,
  x: number,
  y: number,
): MinesweeperState {
  if (state.status === 'won' || state.status === 'lost') return state;

  const cell = state.cells[y]?.[x];
  if (!cell || cell.revealed) return state;
  if (!cell.flagged && state.flagsUsed >= state.mineCount) return state;

  const cells = cloneCells(state.cells);
  cells[y][x] = {
    ...cell,
    flagged: !cell.flagged,
  };

  return {
    ...state,
    cells,
    flagsUsed: state.flagsUsed + (cell.flagged ? -1 : 1),
  };
}

export function remainingMinesForState(state: MinesweeperState): number {
  return state.mineCount - state.flagsUsed;
}

export function scoreMinesweeperResult(
  state: MinesweeperState,
  elapsedSeconds: number,
): number {
  if (state.status !== 'won') return 0;

  const config = minesweeperDifficulties[state.difficulty];
  return Math.max(1, config.scoreBase - elapsedSeconds);
}

function placeMinesForFirstReveal(
  state: MinesweeperState,
  firstReveal: Position,
  random: () => number,
): MinesweeperState {
  const cells = cloneCells(state.cells);
  const candidates = cells
    .flat()
    .filter((cell) => cell.x !== firstReveal.x || cell.y !== firstReveal.y);

  for (let index = 0; index < state.mineCount; index += 1) {
    const candidateIndex = Math.floor(random() * candidates.length);
    const mine = candidates.splice(candidateIndex, 1)[0];
    cells[mine.y][mine.x] = {
      ...cells[mine.y][mine.x],
      hasMine: true,
    };
  }

  return {
    ...state,
    minesPlaced: true,
    cells: cellsWithNeighborCounts(cells),
  };
}

function revealFromCell(
  state: MinesweeperState,
  startX: number,
  startY: number,
): MinesweeperState {
  const cells = cloneCells(state.cells);
  const queue: Position[] = [{ x: startX, y: startY }];
  let revealedCount = state.revealedCount;

  while (queue.length > 0) {
    const position = queue.shift();
    if (!position) break;

    const cell = cells[position.y]?.[position.x];
    if (!cell || cell.revealed || cell.flagged || cell.hasMine) continue;

    cells[position.y][position.x] = {
      ...cell,
      revealed: true,
    };
    revealedCount += 1;

    if (cell.neighboringMines !== 0) continue;

    neighborsFor(cells, position.x, position.y).forEach((neighbor) => {
      if (!neighbor.revealed && !neighbor.flagged && !neighbor.hasMine) {
        queue.push({ x: neighbor.x, y: neighbor.y });
      }
    });
  }

  return {
    ...state,
    cells,
    revealedCount,
  };
}

function cellsWithNeighborCounts(
  cells: MinesweeperCell[][],
): MinesweeperCell[][] {
  return cells.map((row) =>
    row.map((cell) => ({
      ...cell,
      neighboringMines: neighborsFor(cells, cell.x, cell.y).filter(
        (neighbor) => neighbor.hasMine,
      ).length,
    })),
  );
}

function createEmptyCells(width: number, height: number): MinesweeperCell[][] {
  return Array.from({ length: height }, (_row, y) =>
    Array.from({ length: width }, (_cell, x) => ({
      x,
      y,
      hasMine: false,
      revealed: false,
      flagged: false,
      neighboringMines: 0,
    })),
  );
}

function cloneCells(cells: MinesweeperCell[][]): MinesweeperCell[][] {
  return cells.map((row) => row.map((cell) => ({ ...cell })));
}

function neighborsFor(
  cells: MinesweeperCell[][],
  x: number,
  y: number,
): MinesweeperCell[] {
  const neighbors: MinesweeperCell[] = [];

  for (let dy = -1; dy <= 1; dy += 1) {
    for (let dx = -1; dx <= 1; dx += 1) {
      if (dx === 0 && dy === 0) continue;

      const neighbor = cells[y + dy]?.[x + dx];
      if (neighbor) neighbors.push(neighbor);
    }
  }

  return neighbors;
}
