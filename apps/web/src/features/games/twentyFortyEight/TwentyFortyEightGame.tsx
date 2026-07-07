import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent, ReactNode } from 'react';
import { joinClasses } from '../../../helpers/joinClasses';
import { Button } from '../../../ui/primitives/button/Button';
import {
  createInitialTwentyFortyEightState,
  maxTileForBoard,
  moveTwentyFortyEight,
} from './twentyFortyEightEngine';
import type {
  TwentyFortyEightDirection,
  TwentyFortyEightState,
} from './twentyFortyEightEngine';

type Props = {
  initialState?: TwentyFortyEightState;
  onGameOver: (score: number, metadata: Record<string, unknown>) => void;
  onGameReset?: () => void;
  onScoreChange: (score: number) => void;
  random?: () => number;
};

type SwipeStart = {
  x: number;
  y: number;
};

const wrapperClass = 'space-y-4';
const controlsClass =
  'grid w-full max-w-md grid-cols-3 gap-2 [&_button]:min-w-0 [&_button]:w-full';
const boardWrapClass = 'flex flex-col items-center gap-3';
const statusPanelClass =
  'flex max-w-full flex-wrap items-center justify-center gap-2 rounded-lg border border-zinc-300 bg-white p-2 dark:border-zinc-700 dark:bg-zinc-950';
const statsClass =
  'grid grid-cols-3 gap-x-3 rounded-md bg-zinc-50 px-2 py-1 dark:bg-zinc-900';
const statLabelClass =
  'text-[0.625rem] uppercase text-zinc-500 dark:text-zinc-400';
const statValueClass = 'text-xs font-semibold text-zinc-950 dark:text-zinc-50';
const statusClass =
  'rounded-md bg-zinc-100 px-2 py-1 text-xs font-medium text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300';
const winClass =
  'rounded-md bg-amber-100 px-2 py-1 text-xs font-semibold text-amber-800 dark:bg-amber-950/60 dark:text-amber-200';
const boardClass =
  'grid aspect-square w-full max-w-[min(100%,34rem)] touch-none select-none grid-cols-4 gap-2 rounded-xl bg-zinc-300 p-2 shadow-lg shadow-zinc-950/10 dark:bg-zinc-800 sm:gap-3 sm:p-3 lg:max-w-[38rem]';
const cellClass =
  'flex aspect-square min-w-0 items-center justify-center rounded-lg text-xl font-bold tabular-nums text-zinc-900 shadow-inner sm:text-3xl lg:text-4xl';
const emptyCellClass = 'bg-zinc-200/70 text-transparent dark:bg-zinc-900/70';
const touchControlsClass = 'grid w-full max-w-sm grid-cols-3 gap-2 lg:hidden';
const touchSpacerClass = 'h-14 w-full';
const touchButtonClass =
  'flex h-14 touch-none select-none items-center justify-center rounded-lg border border-zinc-300 bg-white text-xl font-semibold text-zinc-950 shadow-sm transition active:scale-95 active:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:active:bg-zinc-800';

const directionKeys: Record<string, TwentyFortyEightDirection> = {
  ArrowUp: 'up',
  w: 'up',
  W: 'up',
  ArrowDown: 'down',
  s: 'down',
  S: 'down',
  ArrowLeft: 'left',
  a: 'left',
  A: 'left',
  ArrowRight: 'right',
  d: 'right',
  D: 'right',
};

export function TwentyFortyEightGame({
  initialState,
  onGameOver,
  onGameReset,
  onScoreChange,
  random = Math.random,
}: Props) {
  const [state, setState] = useState(
    () => initialState ?? createInitialTwentyFortyEightState(random),
  );
  const reportedGameOverRef = useRef(false);
  const runEndReasonRef = useRef<'automatic' | 'manual'>('automatic');
  const swipeStartRef = useRef<SwipeStart | null>(null);

  const move = useCallback(
    (direction: TwentyFortyEightDirection) => {
      setState((current) => moveTwentyFortyEight(current, direction, random));
    },
    [random],
  );

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const direction = directionKeys[event.key];
      if (!direction) return;

      event.preventDefault();
      move(direction);
    }

    window.addEventListener('keydown', handleKeyDown);

    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [move]);

  useEffect(() => {
    onScoreChange(state.score);

    if (state.status !== 'game_over' || reportedGameOverRef.current) return;

    reportedGameOverRef.current = true;
    onGameOver(state.score, {
      run_end_reason: runEndReasonRef.current,
      moves: state.moves,
      max_tile: maxTileForBoard(state.board),
      won: state.hasWon,
    });
  }, [onGameOver, onScoreChange, state]);

  function newGame() {
    const nextState = createInitialTwentyFortyEightState(random);

    reportedGameOverRef.current = false;
    runEndReasonRef.current = 'automatic';
    swipeStartRef.current = null;
    onGameReset?.();
    setState(nextState);
    onScoreChange(nextState.score);
  }

  function endRun() {
    if (state.status === 'game_over') return;
    if (!window.confirm('End this run and submit your current score?')) return;

    runEndReasonRef.current = 'manual';
    swipeStartRef.current = null;
    setState((current) => ({ ...current, status: 'game_over' }));
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    swipeStartRef.current = {
      x: event.clientX,
      y: event.clientY,
    };
  }

  function handlePointerEnd(event: PointerEvent<HTMLDivElement>) {
    const start = swipeStartRef.current;
    swipeStartRef.current = null;
    if (!start) return;

    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    const absoluteX = Math.abs(dx);
    const absoluteY = Math.abs(dy);
    if (Math.max(absoluteX, absoluteY) < 24) return;

    move(
      absoluteX > absoluteY
        ? dx > 0
          ? 'right'
          : 'left'
        : dy > 0
          ? 'down'
          : 'up',
    );
  }

  const statusText =
    state.status === 'game_over'
      ? 'game over'
      : state.hasWon
        ? 'won'
        : state.status;

  return (
    <div className={wrapperClass}>
      <div className={controlsClass} role="group" aria-label="2048 controls">
        <Button size="sm" onClick={newGame}>
          New Game
        </Button>
        <Button variant="secondary" size="sm" onClick={newGame}>
          Restart
        </Button>
        <Button variant="secondary" size="sm" onClick={endRun}>
          End Run
        </Button>
      </div>

      <div className={boardWrapClass}>
        <div className={statusPanelClass} role="group" aria-label="2048 status">
          <dl className={statsClass} aria-label="2048 stats">
            <div>
              <dt className={statLabelClass}>Score</dt>
              <dd className={statValueClass}>{state.score}</dd>
            </div>
            <div>
              <dt className={statLabelClass}>Moves</dt>
              <dd className={statValueClass}>{state.moves}</dd>
            </div>
            <div>
              <dt className={statLabelClass}>Max</dt>
              <dd className={statValueClass}>{maxTileForBoard(state.board)}</dd>
            </div>
          </dl>

          <span className={state.hasWon ? winClass : statusClass}>
            {statusText}
          </span>
        </div>

        <div
          className={boardClass}
          role="grid"
          aria-label="2048 board"
          onPointerCancel={() => {
            swipeStartRef.current = null;
          }}
          onPointerDown={handlePointerDown}
          onPointerLeave={() => {
            swipeStartRef.current = null;
          }}
          onPointerUp={handlePointerEnd}
        >
          {state.board.flatMap((row, y) =>
            row.map((value, x) => (
              <div
                key={`${x}-${y}`}
                className={joinClasses(
                  cellClass,
                  value > 0 ? tileClassForValue(value) : emptyCellClass,
                )}
                data-tile-value={value}
                role="gridcell"
              >
                {value > 0 ? value : null}
              </div>
            )),
          )}
        </div>

        <div
          className={touchControlsClass}
          role="group"
          aria-label="2048 touch controls"
        >
          <span className={touchSpacerClass} aria-hidden="true" />
          <TouchDirectionButton ariaLabel="Move up" onAction={() => move('up')}>
            ↑
          </TouchDirectionButton>
          <span className={touchSpacerClass} aria-hidden="true" />
          <TouchDirectionButton
            ariaLabel="Move left"
            onAction={() => move('left')}
          >
            ←
          </TouchDirectionButton>
          <TouchDirectionButton
            ariaLabel="Move down"
            onAction={() => move('down')}
          >
            ↓
          </TouchDirectionButton>
          <TouchDirectionButton
            ariaLabel="Move right"
            onAction={() => move('right')}
          >
            →
          </TouchDirectionButton>
        </div>
      </div>
    </div>
  );
}

type TouchDirectionButtonProps = {
  ariaLabel: string;
  children: ReactNode;
  onAction: () => void;
};

function TouchDirectionButton({
  ariaLabel,
  children,
  onAction,
}: TouchDirectionButtonProps) {
  function handlePointerDown(event: PointerEvent<HTMLButtonElement>) {
    event.preventDefault();
    onAction();
  }

  return (
    <button
      aria-label={ariaLabel}
      className={touchButtonClass}
      onPointerDown={handlePointerDown}
      type="button"
    >
      {children}
    </button>
  );
}

function tileClassForValue(value: number): string {
  if (value <= 2)
    return 'bg-zinc-100 text-zinc-700 dark:bg-zinc-700 dark:text-zinc-50';
  if (value <= 4)
    return 'bg-sky-100 text-sky-900 dark:bg-sky-900 dark:text-sky-100';
  if (value <= 8)
    return 'bg-cyan-200 text-cyan-950 dark:bg-cyan-800 dark:text-cyan-50';
  if (value <= 16)
    return 'bg-emerald-200 text-emerald-950 dark:bg-emerald-800 dark:text-emerald-50';
  if (value <= 32)
    return 'bg-lime-200 text-lime-950 dark:bg-lime-800 dark:text-lime-50';
  if (value <= 64)
    return 'bg-amber-200 text-amber-950 dark:bg-amber-800 dark:text-amber-50';
  if (value <= 128)
    return 'bg-orange-300 text-orange-950 dark:bg-orange-800 dark:text-orange-50';
  if (value <= 256)
    return 'bg-rose-300 text-rose-950 dark:bg-rose-800 dark:text-rose-50';
  if (value <= 512)
    return 'bg-fuchsia-300 text-fuchsia-950 dark:bg-fuchsia-800 dark:text-fuchsia-50';
  if (value <= 1024)
    return 'bg-violet-300 text-violet-950 dark:bg-violet-800 dark:text-violet-50';

  return 'bg-yellow-300 text-yellow-950 shadow-lg shadow-yellow-500/30 dark:bg-yellow-500 dark:text-yellow-950';
}
