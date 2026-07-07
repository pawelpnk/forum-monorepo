import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { MouseEvent, PointerEvent, ReactNode } from 'react';
import { joinClasses } from '../../../helpers/joinClasses';
import { Button } from '../../../ui/primitives/button/Button';
import {
  changeDirection,
  createInitialSnakeState,
  nextSnakeState,
} from './snakeEngine';
import { boardCells } from './snakeBoardView';
import type { SnakeDirection } from './snakeTypes';

type Props = {
  onGameOver: (score: number, metadata: Record<string, unknown>) => void;
  onGameReset?: () => void;
  onScoreChange: (score: number) => void;
  boardWidth?: number;
  boardHeight?: number;
};

const wrapperClass = 'space-y-4';
const playAreaClass = 'flex flex-col items-center gap-3 lg:items-start';
const controlsClass = 'hidden flex-wrap items-center gap-2 lg:flex';
const boardClass =
  'grid w-fit rounded-lg border-2 border-zinc-400 bg-zinc-100 p-1.5 shadow-sm dark:border-zinc-600 dark:bg-zinc-950 sm:p-2';
const cellClass =
  'h-4 w-4 border border-zinc-300 sm:h-5 sm:w-5 lg:h-6 lg:w-6 xl:h-7 xl:w-7 dark:border-zinc-700';
const emptyCellClass = 'bg-white dark:bg-zinc-900';
const snakeCellClass = 'bg-emerald-500 dark:bg-emerald-400';
const foodCellClass = 'bg-rose-500';
const statusClass = 'text-sm text-zinc-600 dark:text-zinc-400';
const mobileInfoClass =
  'flex max-w-full flex-wrap items-center gap-2 rounded-lg border border-zinc-300 bg-white p-2 dark:border-zinc-700 dark:bg-zinc-950 lg:hidden';
const mobileStatsClass =
  'grid grid-cols-3 gap-x-3 rounded-md bg-zinc-50 px-2 py-1 dark:bg-zinc-900';
const mobileStatusClass =
  'rounded-md bg-zinc-100 px-2 py-1 text-xs font-medium text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300';
const mobileStatLabelClass =
  'text-[0.625rem] uppercase text-zinc-500 dark:text-zinc-400';
const mobileStatValueClass =
  'text-xs font-semibold text-zinc-950 dark:text-zinc-50';
const touchControlsClass =
  'mt-2 flex w-full max-w-xs flex-col items-center gap-2 lg:hidden';
const touchControlsGridClass = 'grid w-fit grid-cols-3 gap-2';
const touchControlsBottomClass = 'grid w-full grid-cols-3 gap-2';
const touchSpacerClass = 'h-14 w-14';
const touchButtonClass =
  'flex h-14 w-14 touch-none select-none items-center justify-center rounded-lg border border-zinc-300 bg-white text-xl font-semibold text-zinc-950 shadow-sm transition active:scale-95 active:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:active:bg-zinc-800';
const touchWideButtonClass = 'w-full px-3 text-sm';
const snakeTickMs = 220;

const keyDirections: Record<string, SnakeDirection> = {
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

export function SnakeGame({
  onGameOver,
  onGameReset,
  onScoreChange,
  boardWidth = 20,
  boardHeight = 20,
}: Props) {
  const [state, setState] = useState(() =>
    createInitialSnakeState(boardWidth, boardHeight),
  );
  const reportedGameOverRef = useRef(false);
  const runEndReasonRef = useRef<'automatic' | 'manual'>('automatic');

  const changeSnakeDirection = useCallback((direction: SnakeDirection) => {
    setState((current) =>
      current.status === 'paused' || current.status === 'game_over'
        ? current
        : changeDirection(current, direction),
    );
  }, []);

  const moveUp = useCallback(() => {
    changeSnakeDirection('up');
  }, [changeSnakeDirection]);

  const moveDown = useCallback(() => {
    changeSnakeDirection('down');
  }, [changeSnakeDirection]);

  const moveLeft = useCallback(() => {
    changeSnakeDirection('left');
  }, [changeSnakeDirection]);

  const moveRight = useCallback(() => {
    changeSnakeDirection('right');
  }, [changeSnakeDirection]);

  const togglePause = useCallback(() => {
    setState((current) => {
      if (current.status === 'ready') return { ...current, status: 'playing' };
      if (current.status === 'playing') return { ...current, status: 'paused' };
      if (current.status === 'paused') return { ...current, status: 'playing' };

      return current;
    });
  }, []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const direction = keyDirections[event.key];
      if (!direction) return;

      event.preventDefault();

      switch (direction) {
        case 'up':
          moveUp();
          break;
        case 'down':
          moveDown();
          break;
        case 'left':
          moveLeft();
          break;
        case 'right':
          moveRight();
          break;
        default:
          break;
      }
    }

    window.addEventListener('keydown', handleKeyDown);

    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [moveDown, moveLeft, moveRight, moveUp]);

  useEffect(() => {
    if (state.status !== 'playing') return undefined;

    const interval = window.setInterval(() => {
      setState((current) => nextSnakeState(current));
    }, snakeTickMs);

    return () => window.clearInterval(interval);
  }, [state.status]);

  useEffect(() => {
    onScoreChange(state.score);

    if (state.status !== 'game_over' || reportedGameOverRef.current) return;

    reportedGameOverRef.current = true;
    onGameOver(state.score, {
      run_end_reason: runEndReasonRef.current,
      length: state.snake.length,
      board_width: state.boardWidth,
      board_height: state.boardHeight,
    });
  }, [onGameOver, onScoreChange, state]);

  const cells = useMemo(() => boardCells(state), [state]);

  function startGame() {
    if (state.status === 'game_over') {
      const nextState = {
        ...createInitialSnakeState(boardWidth, boardHeight),
        status: 'playing' as const,
      };

      reportedGameOverRef.current = false;
      runEndReasonRef.current = 'automatic';
      onGameReset?.();
      setState(nextState);
      onScoreChange(nextState.score);
      return;
    }

    if (state.status === 'ready') {
      onGameReset?.();
    }

    setState((current) => ({ ...current, status: 'playing' }));
  }

  function pauseGame() {
    setState((current) => ({
      ...current,
      status: current.status === 'playing' ? 'paused' : current.status,
    }));
  }

  function restartGame() {
    const nextState = createInitialSnakeState(boardWidth, boardHeight);

    reportedGameOverRef.current = false;
    runEndReasonRef.current = 'automatic';
    onGameReset?.();
    setState(nextState);
    onScoreChange(nextState.score);
  }

  function endRun() {
    if (state.status === 'game_over') return;
    if (!window.confirm('End this run and submit your current score?')) return;

    runEndReasonRef.current = 'manual';
    setState((current) => ({ ...current, status: 'game_over' }));
  }

  return (
    <div className={wrapperClass}>
      <div className={controlsClass}>
        <Button size="sm" onClick={startGame}>
          {state.status === 'paused' ? 'Resume' : 'Start'}
        </Button>
        <Button variant="secondary" size="sm" onClick={pauseGame}>
          Pause
        </Button>
        <Button variant="secondary" size="sm" onClick={restartGame}>
          Restart
        </Button>
        <Button variant="secondary" size="sm" onClick={endRun}>
          End Run
        </Button>
        <span className={statusClass}>Status: {state.status}</span>
      </div>

      <div className={playAreaClass}>
        <div
          className={mobileInfoClass}
          role="group"
          aria-label="Compact game status"
        >
          <dl className={mobileStatsClass} aria-label="Snake stats">
            <div>
              <dt className={mobileStatLabelClass}>Score</dt>
              <dd className={mobileStatValueClass}>{state.score}</dd>
            </div>
            <div>
              <dt className={mobileStatLabelClass}>Length</dt>
              <dd className={mobileStatValueClass}>{state.snake.length}</dd>
            </div>
            <div>
              <dt className={mobileStatLabelClass}>Board</dt>
              <dd className={mobileStatValueClass}>
                {state.boardWidth}x{state.boardHeight}
              </dd>
            </div>
          </dl>

          <span className={mobileStatusClass}>{state.status}</span>
        </div>

        <div
          className={boardClass}
          style={{
            gridTemplateColumns: `repeat(${state.boardWidth}, minmax(0, 1fr))`,
          }}
          role="grid"
          aria-label="Snake board"
        >
          {cells.map((cell) => (
            <div
              key={`${cell.position.x}-${cell.position.y}`}
              className={joinClasses(cellClass, cellClassFor(cell.kind))}
              data-cell-kind={cell.kind}
              role="gridcell"
            />
          ))}
        </div>

        <div
          className={touchControlsClass}
          role="group"
          aria-label="Touch controls"
        >
          <div className={touchControlsGridClass}>
            <span className={touchSpacerClass} aria-hidden="true" />
            <TouchControlButton
              ariaLabel="Move up"
              title="Move up"
              onAction={moveUp}
            >
              ↑
            </TouchControlButton>
            <span className={touchSpacerClass} aria-hidden="true" />

            <TouchControlButton
              ariaLabel="Move left"
              title="Move left"
              onAction={moveLeft}
            >
              ←
            </TouchControlButton>
            <TouchControlButton
              ariaLabel="Move down"
              title="Move down"
              onAction={moveDown}
            >
              ↓
            </TouchControlButton>
            <TouchControlButton
              ariaLabel="Move right"
              title="Move right"
              onAction={moveRight}
            >
              →
            </TouchControlButton>
          </div>

          <div className={touchControlsBottomClass}>
            <TouchControlButton
              ariaLabel={
                state.status === 'paused'
                  ? 'Resume game'
                  : state.status === 'ready'
                    ? 'Start game'
                    : 'Pause game'
              }
              title={
                state.status === 'paused'
                  ? 'Resume'
                  : state.status === 'ready'
                    ? 'Start'
                    : 'Pause'
              }
              className={touchWideButtonClass}
              onAction={togglePause}
            >
              {state.status === 'paused'
                ? 'Resume'
                : state.status === 'ready'
                  ? 'Start'
                  : 'Pause'}
            </TouchControlButton>
            <TouchControlButton
              ariaLabel="Restart game"
              title="Restart"
              className={touchWideButtonClass}
              onAction={restartGame}
            >
              Restart
            </TouchControlButton>
            <TouchControlButton
              ariaLabel="End run"
              title="End Run"
              className={touchWideButtonClass}
              onAction={endRun}
            >
              End Run
            </TouchControlButton>
          </div>
        </div>
      </div>
    </div>
  );
}

function cellClassFor(kind: ReturnType<typeof boardCells>[number]['kind']) {
  if (kind === 'snake') return snakeCellClass;
  if (kind === 'food') return foodCellClass;

  return emptyCellClass;
}

type TouchControlButtonProps = {
  ariaLabel: string;
  children: ReactNode;
  className?: string;
  onAction: () => void;
  title: string;
};

function TouchControlButton({
  ariaLabel,
  children,
  className,
  onAction,
  title,
}: TouchControlButtonProps) {
  const handledPointerRef = useRef(false);

  function handlePointerDown(event: PointerEvent<HTMLButtonElement>) {
    handledPointerRef.current = true;
    event.preventDefault();
    onAction();
  }

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();

    if (handledPointerRef.current) {
      handledPointerRef.current = false;
      return;
    }

    onAction();
  }

  return (
    <button
      aria-label={ariaLabel}
      className={joinClasses(touchButtonClass, className)}
      onClick={handleClick}
      onPointerDown={handlePointerDown}
      title={title}
      type="button"
    >
      {children}
    </button>
  );
}
