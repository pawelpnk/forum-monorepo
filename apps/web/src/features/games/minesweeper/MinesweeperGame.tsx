import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  ChangeEvent,
  MouseEvent as ReactMouseEvent,
  PointerEvent as ReactPointerEvent,
} from 'react';
import { joinClasses } from '../../../helpers/joinClasses';
import { Button } from '../../../ui/primitives/button/Button';
import {
  createInitialMinesweeperState,
  minesweeperDifficulties,
  remainingMinesForState,
  revealMinesweeperCell,
  scoreMinesweeperResult,
  toggleMinesweeperFlag,
} from './minesweeperEngine';
import type {
  MinesweeperCell,
  MinesweeperDifficulty,
  MinesweeperState,
} from './minesweeperEngine';

type Props = {
  initialDifficulty?: MinesweeperDifficulty;
  initialState?: MinesweeperState;
  onGameOver: (score: number, metadata: Record<string, unknown>) => void;
  onGameReset?: () => void;
  onDifficultyChange?: (difficulty: MinesweeperDifficulty) => void;
  onScoreChange: (score: number) => void;
  random?: () => number;
};

const difficultyOptions = Object.values(minesweeperDifficulties);
const longPressDelayMs = 500;

const wrapperClass = 'space-y-4';
const controlsClass =
  'grid w-full max-w-xl grid-cols-2 gap-2 sm:grid-cols-4 [&_button]:min-w-0 [&_button]:w-full';
const settingsClass =
  'flex w-full max-w-xl flex-wrap items-end gap-3 rounded-lg border border-zinc-300 bg-white p-3 dark:border-zinc-700 dark:bg-zinc-950';
const selectWrapClass = 'min-w-40 flex-1 space-y-1';
const labelClass =
  'block text-xs font-medium uppercase text-zinc-500 dark:text-zinc-400';
const selectClass =
  'w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm font-medium text-zinc-950 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50';
const hintClass = 'text-xs text-zinc-500 dark:text-zinc-400';
const boardWrapClass = 'flex flex-col items-center gap-3';
const statusPanelClass =
  'flex max-w-full flex-wrap items-center justify-center gap-2 rounded-lg border border-zinc-300 bg-white p-2 dark:border-zinc-700 dark:bg-zinc-950';
const statsClass =
  'grid grid-cols-2 gap-x-4 gap-y-1 rounded-md bg-zinc-50 px-3 py-2 dark:bg-zinc-900 sm:grid-cols-4';
const statLabelClass =
  'text-[0.625rem] uppercase text-zinc-500 dark:text-zinc-400';
const statValueClass = 'text-xs font-semibold text-zinc-950 dark:text-zinc-50';
const statusClass =
  'rounded-md bg-zinc-100 px-2 py-1 text-xs font-medium text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300';
const wonClass =
  'rounded-md bg-emerald-100 px-2 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200';
const lostClass =
  'rounded-md bg-rose-100 px-2 py-1 text-xs font-semibold text-rose-800 dark:bg-rose-950/60 dark:text-rose-200';
const boardClass =
  'grid w-full max-w-[min(100%,42rem)] touch-none select-none gap-1 rounded-xl bg-zinc-900 p-2 shadow-lg shadow-zinc-950/10 dark:bg-zinc-950 sm:gap-1.5 sm:p-3 lg:max-w-[46rem]';
const cellClass =
  'flex aspect-square min-w-0 items-center justify-center rounded-md border text-[0.65rem] font-bold tabular-nums transition sm:text-xs md:text-sm';
const hiddenCellClass =
  'border-zinc-400 bg-zinc-200 text-zinc-700 shadow-sm hover:bg-zinc-100 active:scale-95 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700';
const flaggedCellClass =
  'border-amber-400 bg-amber-200 text-amber-950 shadow-sm dark:border-amber-700 dark:bg-amber-800 dark:text-amber-50';
const emptyCellClass =
  'border-zinc-300 bg-zinc-50 text-transparent dark:border-zinc-800 dark:bg-zinc-900';
const mineCellClass =
  'border-rose-400 bg-rose-500 text-white shadow-sm dark:border-rose-700 dark:bg-rose-700';

export function MinesweeperGame({
  initialDifficulty = 'easy',
  initialState,
  onDifficultyChange,
  onGameOver,
  onGameReset,
  onScoreChange,
  random = Math.random,
}: Props) {
  const [difficulty, setDifficulty] = useState<MinesweeperDifficulty>(
    () => initialState?.difficulty ?? initialDifficulty,
  );
  const [state, setState] = useState(
    () => initialState ?? createInitialMinesweeperState(difficulty),
  );
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [flagMode, setFlagMode] = useState(false);
  const [runEnded, setRunEnded] = useState(false);
  const reportedGameOverRef = useRef(false);
  const startedAtRef = useRef<number | null>(null);
  const longPressTimerRef = useRef<number | null>(null);
  const longPressedCellRef = useRef<string | null>(null);

  const clearLongPressTimer = useCallback(() => {
    if (longPressTimerRef.current === null) return;

    window.clearTimeout(longPressTimerRef.current);
    longPressTimerRef.current = null;
  }, []);

  const elapsedSecondsNow = useCallback(() => {
    if (startedAtRef.current === null) return elapsedSeconds;

    return Math.max(
      elapsedSeconds,
      Math.floor((Date.now() - startedAtRef.current) / 1000),
    );
  }, [elapsedSeconds]);

  const startNewGame = useCallback(
    (nextDifficulty: MinesweeperDifficulty = difficulty) => {
      const nextState = createInitialMinesweeperState(nextDifficulty);

      clearLongPressTimer();
      longPressedCellRef.current = null;
      reportedGameOverRef.current = false;
      startedAtRef.current = null;
      setDifficulty(nextDifficulty);
      setFlagMode(false);
      setRunEnded(false);
      setElapsedSeconds(0);
      setState(nextState);
      onGameReset?.();
      onDifficultyChange?.(nextDifficulty);
      onScoreChange(0);
    },
    [
      clearLongPressTimer,
      difficulty,
      onDifficultyChange,
      onGameReset,
      onScoreChange,
    ],
  );

  const flagCell = useCallback((x: number, y: number) => {
    setState((current) => toggleMinesweeperFlag(current, x, y));
  }, []);

  const revealCell = useCallback(
    (x: number, y: number) => {
      setState((current) => {
        const next = revealMinesweeperCell(current, x, y, random);

        if (
          current.status === 'ready' &&
          next.status === 'playing' &&
          startedAtRef.current === null
        ) {
          startedAtRef.current = Date.now();
        }

        return next;
      });
    },
    [random],
  );

  useEffect(() => {
    if (runEnded || state.status !== 'playing') return undefined;

    if (startedAtRef.current === null) {
      startedAtRef.current = Date.now() - elapsedSeconds * 1000;
    }

    const updateElapsedSeconds = () => {
      if (startedAtRef.current === null) return;

      setElapsedSeconds(Math.floor((Date.now() - startedAtRef.current) / 1000));
    };

    updateElapsedSeconds();
    const intervalId = window.setInterval(updateElapsedSeconds, 1000);

    return () => window.clearInterval(intervalId);
  }, [elapsedSeconds, runEnded, state.status]);

  useEffect(() => {
    const displayScore =
      state.status === 'won'
        ? scoreMinesweeperResult(state, elapsedSeconds)
        : state.status === 'lost'
          ? 0
          : state.revealedCount;

    onScoreChange(displayScore);

    if (
      reportedGameOverRef.current ||
      (state.status !== 'won' && state.status !== 'lost')
    ) {
      return;
    }

    reportedGameOverRef.current = true;
    const finalElapsedSeconds = elapsedSecondsNow();
    const finalScore =
      state.status === 'won'
        ? scoreMinesweeperResult(state, finalElapsedSeconds)
        : 0;

    onScoreChange(finalScore);
    onGameOver(finalScore, {
      difficulty: state.difficulty,
      elapsed_seconds: finalElapsedSeconds,
      flags_used: state.flagsUsed,
      mines: state.mineCount,
      revealed_cells: state.revealedCount,
      width: state.width,
      height: state.height,
      won: state.status === 'won',
    });
  }, [elapsedSeconds, elapsedSecondsNow, onGameOver, onScoreChange, state]);

  useEffect(() => () => clearLongPressTimer(), [clearLongPressTimer]);

  function handleDifficultyChange(event: ChangeEvent<HTMLSelectElement>) {
    startNewGame(event.target.value as MinesweeperDifficulty);
  }

  function handleEndRun() {
    if (
      runEnded ||
      state.status === 'won' ||
      state.status === 'lost' ||
      !window.confirm('End this run and submit your current score?')
    ) {
      return;
    }

    clearLongPressTimer();
    setRunEnded(true);

    const finalElapsedSeconds = elapsedSecondsNow();
    const finalScore = state.revealedCount;

    onScoreChange(finalScore);
    onGameOver(finalScore, {
      difficulty: state.difficulty,
      elapsed_seconds: finalElapsedSeconds,
      flags_used: state.flagsUsed,
      mines: state.mineCount,
      revealed_cells: state.revealedCount,
      run_end_reason: 'manual',
      width: state.width,
      height: state.height,
      won: false,
    });
  }

  function handleCellClick(cell: MinesweeperCell) {
    if (runEnded) return;

    const key = cellKey(cell);

    if (longPressedCellRef.current === key) {
      longPressedCellRef.current = null;
      return;
    }

    if (flagMode) {
      flagCell(cell.x, cell.y);
      return;
    }

    revealCell(cell.x, cell.y);
  }

  function handleCellContextMenu(
    event: ReactMouseEvent<HTMLButtonElement>,
    cell: MinesweeperCell,
  ) {
    event.preventDefault();
    if (runEnded) return;

    flagCell(cell.x, cell.y);
  }

  function handleCellPointerDown(
    event: ReactPointerEvent<HTMLButtonElement>,
    cell: MinesweeperCell,
  ) {
    if (runEnded) return;
    if (event.pointerType === 'mouse') return;

    clearLongPressTimer();
    longPressedCellRef.current = null;
    const key = cellKey(cell);

    longPressTimerRef.current = window.setTimeout(() => {
      longPressedCellRef.current = key;
      flagCell(cell.x, cell.y);
      longPressTimerRef.current = null;
    }, longPressDelayMs);
  }

  const statusText = runEnded ? 'ended' : statusLabelFor(state.status);
  const isRunEnded =
    runEnded || state.status === 'won' || state.status === 'lost';

  return (
    <div className={wrapperClass}>
      <div
        className={controlsClass}
        role="group"
        aria-label="Minesweeper controls"
      >
        <Button size="sm" onClick={() => startNewGame()}>
          New Game
        </Button>
        <Button variant="secondary" size="sm" onClick={() => startNewGame()}>
          Restart
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={isRunEnded}
          onClick={handleEndRun}
        >
          End Run
        </Button>
        <Button
          aria-pressed={flagMode}
          size="sm"
          variant={flagMode ? 'primary' : 'secondary'}
          disabled={isRunEnded}
          onClick={() => setFlagMode((enabled) => !enabled)}
        >
          Flag Mode
        </Button>
      </div>

      <div className={settingsClass}>
        <div className={selectWrapClass}>
          <label className={labelClass} htmlFor="minesweeper-difficulty">
            Difficulty
          </label>
          <select
            className={selectClass}
            id="minesweeper-difficulty"
            value={difficulty}
            onChange={handleDifficultyChange}
          >
            {difficultyOptions.map((option) => (
              <option key={option.key} value={option.key}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <p className={hintClass}>
          Left click or tap to reveal. Right click, long press, or flag mode to
          mark.
        </p>
      </div>

      <div className={boardWrapClass}>
        <div
          className={statusPanelClass}
          role="group"
          aria-label="Minesweeper status"
        >
          <dl className={statsClass} aria-label="Minesweeper stats">
            <div>
              <dt className={statLabelClass}>Mines</dt>
              <dd className={statValueClass}>
                {remainingMinesForState(state)}
              </dd>
            </div>
            <div>
              <dt className={statLabelClass}>Time</dt>
              <dd className={statValueClass}>{elapsedSeconds}s</dd>
            </div>
            <div>
              <dt className={statLabelClass}>Difficulty</dt>
              <dd className={statValueClass}>
                {minesweeperDifficulties[state.difficulty].label}
              </dd>
            </div>
            <div>
              <dt className={statLabelClass}>Revealed</dt>
              <dd className={statValueClass}>{state.revealedCount}</dd>
            </div>
          </dl>

          <span
            className={runEnded ? statusClass : statusClassFor(state.status)}
          >
            {statusText}
          </span>
        </div>

        <div
          className={boardClass}
          role="grid"
          aria-label="Minesweeper board"
          onContextMenu={(event) => event.preventDefault()}
          style={{
            gridTemplateColumns: `repeat(${state.width}, minmax(0, 1fr))`,
          }}
        >
          {state.cells.flatMap((row) =>
            row.map((cell) => (
              <button
                key={cellKey(cell)}
                aria-label={cellLabelFor(cell)}
                className={joinClasses(cellClass, cellClassFor(cell))}
                data-cell-state={cellStateFor(cell)}
                data-testid={`minesweeper-cell-${cell.x}-${cell.y}`}
                disabled={isRunEnded}
                role="gridcell"
                type="button"
                onClick={() => handleCellClick(cell)}
                onContextMenu={(event) => handleCellContextMenu(event, cell)}
                onPointerCancel={clearLongPressTimer}
                onPointerDown={(event) => handleCellPointerDown(event, cell)}
                onPointerLeave={clearLongPressTimer}
                onPointerUp={clearLongPressTimer}
              >
                {cellContentFor(cell)}
              </button>
            )),
          )}
        </div>
      </div>
    </div>
  );
}

function cellKey(cell: MinesweeperCell): string {
  return `${cell.x}-${cell.y}`;
}

function cellContentFor(cell: MinesweeperCell) {
  if (cell.flagged && !cell.revealed) return 'F';
  if (!cell.revealed) return null;
  if (cell.hasMine) return '*';
  if (cell.neighboringMines === 0) return null;

  return cell.neighboringMines;
}

function cellLabelFor(cell: MinesweeperCell): string {
  const position = `${cell.x + 1}, ${cell.y + 1}`;

  if (cell.flagged && !cell.revealed) return `Flagged cell ${position}`;
  if (!cell.revealed) return `Hidden cell ${position}`;
  if (cell.hasMine) return `Mine at cell ${position}`;
  if (cell.neighboringMines === 0) return `Empty cell ${position}`;

  return `${cell.neighboringMines} neighboring mines at cell ${position}`;
}

function cellStateFor(cell: MinesweeperCell): string {
  if (cell.revealed && cell.hasMine) return 'mine';
  if (cell.revealed) return 'revealed';
  if (cell.flagged) return 'flagged';

  return 'hidden';
}

function cellClassFor(cell: MinesweeperCell): string {
  if (cell.revealed && cell.hasMine) return mineCellClass;
  if (cell.flagged && !cell.revealed) return flaggedCellClass;
  if (!cell.revealed) return hiddenCellClass;
  if (cell.neighboringMines === 0) return emptyCellClass;

  return joinClasses(emptyCellClass, numberClassFor(cell.neighboringMines));
}

function numberClassFor(value: number): string {
  if (value === 1) return 'text-sky-700 dark:text-sky-300';
  if (value === 2) return 'text-emerald-700 dark:text-emerald-300';
  if (value === 3) return 'text-rose-700 dark:text-rose-300';
  if (value === 4) return 'text-violet-700 dark:text-violet-300';
  if (value === 5) return 'text-amber-700 dark:text-amber-300';

  return 'text-cyan-700 dark:text-cyan-300';
}

function statusClassFor(status: MinesweeperState['status']): string {
  if (status === 'won') return wonClass;
  if (status === 'lost') return lostClass;

  return statusClass;
}

function statusLabelFor(status: MinesweeperState['status']): string {
  if (status === 'won') return 'won';
  if (status === 'lost') return 'lost';
  if (status === 'playing') return 'playing';

  return 'ready';
}
