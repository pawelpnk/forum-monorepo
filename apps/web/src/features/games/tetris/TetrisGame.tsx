import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { MouseEvent, PointerEvent, ReactNode } from 'react';
import { joinClasses } from '../../../helpers/joinClasses';
import { Button } from '../../../ui/primitives/button/Button';
import { boardWithActivePiece } from './tetrisBoardView';
import type { TetrisPiece } from './tetrisTypes';
import {
  createInitialTetrisState,
  dropPiece,
  movePiece,
  rotatePiece,
  tickTetris,
} from './tetrisEngine';

type Props = {
  onGameOver: (score: number, metadata: Record<string, unknown>) => void;
  onGameReset?: () => void;
  onScoreChange: (score: number) => void;
};

const wrapperClass = 'space-y-4';
const gameLayoutClass =
  'space-y-3 lg:grid lg:grid-cols-[auto_minmax(12rem,16rem)] lg:items-start lg:gap-4 lg:space-y-0';
const playAreaClass = 'flex flex-col items-center gap-3 lg:block';
const controlsClass =
  'grid grid-cols-3 gap-1 [&_button]:min-w-0 [&_button]:w-full [&_button]:px-1.5';
const endRunActionClass =
  'border-t border-zinc-200 pt-3 dark:border-zinc-800';
const endRunButtonClass = 'w-full';
const boardClass =
  'grid w-fit rounded-lg border-2 border-zinc-400 bg-zinc-100 p-1.5 shadow-sm dark:border-zinc-600 dark:bg-zinc-950 sm:p-2';
const cellClass =
  'h-4 w-4 border border-zinc-300 sm:h-6 sm:w-6 lg:h-7 lg:w-7 dark:border-zinc-700';
const emptyCellClass = 'bg-white dark:bg-zinc-900';
const filledCellClass = 'bg-sky-500 dark:bg-sky-400';
const activeCellClass = 'bg-amber-300 dark:bg-amber-300';
const ghostCellClass =
  'border-amber-500/80 bg-amber-300/20 dark:border-amber-200/70 dark:bg-amber-200/15';
const sidePanelClass =
  'hidden w-full max-w-sm space-y-4 rounded-lg border border-zinc-300 bg-white p-3 dark:border-zinc-700 dark:bg-zinc-950 lg:block lg:w-56';
const mobileInfoClass =
  'flex max-w-full flex-wrap items-center gap-2 rounded-lg border border-zinc-300 bg-white p-2 dark:border-zinc-700 dark:bg-zinc-950 lg:hidden';
const mobileNextClass =
  'flex items-center gap-2 rounded-md bg-zinc-50 px-2 py-1 dark:bg-zinc-900';
const mobileStatsClass =
  'grid grid-cols-3 gap-x-3 rounded-md bg-zinc-50 px-2 py-1 dark:bg-zinc-900';
const mobileStatusClass =
  'rounded-md bg-zinc-100 px-2 py-1 text-xs font-medium text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300';
const mobileToggleLabelClass =
  'flex items-center gap-1 rounded-md bg-zinc-50 px-2 py-1 text-xs text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300';
const mobileStatLabelClass =
  'text-[0.625rem] uppercase text-zinc-500 dark:text-zinc-400';
const mobileStatValueClass =
  'text-xs font-semibold text-zinc-950 dark:text-zinc-50';
const panelSectionClass = 'space-y-2';
const panelTitleClass =
  'text-xs font-semibold uppercase text-zinc-500 dark:text-zinc-400';
const previewWrapperClass =
  'flex min-h-24 items-center justify-center rounded-md border border-zinc-300 bg-zinc-50 p-3 dark:border-zinc-700 dark:bg-zinc-900';
const previewGridClass = 'grid w-fit';
const previewCellClass =
  'h-5 w-5 border border-zinc-300 sm:h-6 sm:w-6 dark:border-zinc-700';
const mobilePreviewCellClass =
  'h-3 w-3 border border-zinc-300 dark:border-zinc-700';
const previewEmptyCellClass = 'border-transparent bg-transparent';
const statsClass =
  'divide-y divide-zinc-200 text-sm text-zinc-700 dark:divide-zinc-800 dark:text-zinc-300';
const statRowClass = 'flex items-center justify-between gap-4 py-2';
const statLabelClass = 'text-zinc-500 dark:text-zinc-400';
const statValueClass = 'font-medium text-zinc-950 dark:text-zinc-50';
const toggleLabelClass =
  'flex w-fit items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300';
const checkboxClass = 'h-4 w-4 accent-zinc-950 dark:accent-zinc-100';
const touchControlsClass =
  'mt-2 flex w-full max-w-xs flex-col items-center gap-2 lg:hidden';
const touchControlsGridClass = 'grid w-fit grid-cols-3 gap-2';
const touchControlsBottomClass = 'grid w-full grid-cols-3 gap-2';
const touchSpacerClass = 'h-14 w-14';
const touchButtonClass =
  'flex h-14 w-14 touch-none select-none items-center justify-center rounded-lg border border-zinc-300 bg-white text-xl font-semibold text-zinc-950 shadow-sm transition active:scale-95 active:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:active:bg-zinc-800';
const touchWideButtonClass = 'w-full px-3 text-sm';

const movementKeys = ['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', ' '];

export function TetrisGame({ onGameOver, onGameReset, onScoreChange }: Props) {
  const [state, setState] = useState(() => createInitialTetrisState('T', 'O'));
  const [showLandingGuide, setShowLandingGuide] = useState(true);
  const reportedGameOverRef = useRef(false);
  const runEndReasonRef = useRef<'automatic' | 'manual'>('automatic');

  const moveLeft = useCallback(() => {
    setState((current) =>
      current.status === 'playing' ? movePiece(current, -1, 0) : current,
    );
  }, []);

  const moveRight = useCallback(() => {
    setState((current) =>
      current.status === 'playing' ? movePiece(current, 1, 0) : current,
    );
  }, []);

  const softDrop = useCallback(() => {
    setState((current) =>
      current.status === 'playing' ? tickTetris(current) : current,
    );
  }, []);

  const rotate = useCallback(() => {
    setState((current) =>
      current.status === 'playing' ? rotatePiece(current) : current,
    );
  }, []);

  const hardDrop = useCallback(() => {
    setState((current) =>
      current.status === 'playing' ? dropPiece(current) : current,
    );
  }, []);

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
      if (!movementKeys.includes(event.key)) return;

      event.preventDefault();

      switch (event.key) {
        case 'ArrowLeft':
          moveLeft();
          break;
        case 'ArrowRight':
          moveRight();
          break;
        case 'ArrowDown':
          softDrop();
          break;
        case 'ArrowUp':
          rotate();
          break;
        case ' ':
          hardDrop();
          break;
        default:
          break;
      }
    }

    window.addEventListener('keydown', handleKeyDown);

    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [hardDrop, moveLeft, moveRight, rotate, softDrop]);

  useEffect(() => {
    if (state.status !== 'playing') return undefined;

    const interval = window.setInterval(
      () => {
        setState((current) => tickTetris(current));
      },
      Math.max(180, 700 - state.level * 45),
    );

    return () => window.clearInterval(interval);
  }, [state.level, state.status]);

  useEffect(() => {
    onScoreChange(state.score);

    if (state.status !== 'game_over' || reportedGameOverRef.current) return;

    reportedGameOverRef.current = true;
    onGameOver(state.score, {
      run_end_reason: runEndReasonRef.current,
      lines: state.lines,
      level: state.level,
    });
  }, [onGameOver, onScoreChange, state]);

  const visibleBoard = useMemo(
    () => boardWithActivePiece(state, { showGhost: showLandingGuide }),
    [showLandingGuide, state],
  );

  function startGame() {
    if (state.status === 'game_over') {
      const nextState = {
        ...createInitialTetrisState('T', 'O'),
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
    const nextState = createInitialTetrisState('T', 'O');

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
      <div className={gameLayoutClass}>
        <div className={playAreaClass}>
          <div
            className={mobileInfoClass}
            role="group"
            aria-label="Compact game status"
          >
            <div className={mobileNextClass}>
              <span className={panelTitleClass}>Next</span>
              <PiecePreview
                ariaLabel={`Mobile next piece: ${state.nextPiece.type}`}
                cellClassName={mobilePreviewCellClass}
                piece={state.nextPiece}
              />
            </div>

            <dl className={mobileStatsClass} aria-label="Tetris stats">
              <div>
                <dt className={mobileStatLabelClass}>Score</dt>
                <dd className={mobileStatValueClass}>{state.score}</dd>
              </div>
              <div>
                <dt className={mobileStatLabelClass}>Lines</dt>
                <dd className={mobileStatValueClass}>{state.lines}</dd>
              </div>
              <div>
                <dt className={mobileStatLabelClass}>Level</dt>
                <dd className={mobileStatValueClass}>{state.level}</dd>
              </div>
            </dl>

            <span className={mobileStatusClass}>{state.status}</span>

            <label className={mobileToggleLabelClass}>
              <input
                aria-label="Landing guide"
                className={checkboxClass}
                type="checkbox"
                checked={showLandingGuide}
                onChange={(event) => setShowLandingGuide(event.target.checked)}
              />
              Guide
            </label>
          </div>

          <div
            className={boardClass}
            style={{ gridTemplateColumns: 'repeat(10, minmax(0, 1fr))' }}
            role="grid"
            aria-label="Tetris board"
          >
            {visibleBoard.flatMap((row, y) =>
              row.map((cell, x) => (
                <div
                  key={`${x}-${y}`}
                  className={joinClasses(cellClass, cellClassFor(cell))}
                  data-cell-kind={cellKindFor(cell)}
                  role="gridcell"
                />
              )),
            )}
          </div>

          <div
            className={touchControlsClass}
            role="group"
            aria-label="Touch controls"
          >
            <div className={touchControlsGridClass}>
              <span className={touchSpacerClass} aria-hidden="true" />
              <TouchControlButton
                ariaLabel="Rotate piece"
                title="Rotate"
                onAction={rotate}
              >
                ↻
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
                ariaLabel="Soft drop"
                title="Soft drop"
                onAction={softDrop}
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
                ariaLabel="Hard drop"
                title="Hard drop"
                className={touchWideButtonClass}
                onAction={hardDrop}
              >
                Drop
              </TouchControlButton>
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

        <aside className={sidePanelClass} aria-label="Tetris details">
          <section className={panelSectionClass}>
            <h2 className={panelTitleClass}>Next</h2>
            <div className={previewWrapperClass}>
              <PiecePreview
                ariaLabel={`Next piece: ${state.nextPiece.type}`}
                cellClassName={previewCellClass}
                piece={state.nextPiece}
              />
            </div>
          </section>

          <dl className={statsClass}>
            <div className={statRowClass}>
              <dt className={statLabelClass}>Status:</dt>
              <dd className={statValueClass}>{state.status}</dd>
            </div>
            <div className={statRowClass}>
              <dt className={statLabelClass}>Lines:</dt>
              <dd className={statValueClass}>{state.lines}</dd>
            </div>
            <div className={statRowClass}>
              <dt className={statLabelClass}>Level:</dt>
              <dd className={statValueClass}>{state.level}</dd>
            </div>
          </dl>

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
          </div>

          <div className={endRunActionClass}>
            <Button
              variant="secondary"
              size="sm"
              className={endRunButtonClass}
              onClick={endRun}
            >
              End Run
            </Button>
          </div>

          <label className={toggleLabelClass}>
            <input
              className={checkboxClass}
              type="checkbox"
              checked={showLandingGuide}
              onChange={(event) => setShowLandingGuide(event.target.checked)}
            />
            Landing guide
          </label>
        </aside>
      </div>
    </div>
  );
}

function cellClassFor(
  cell: ReturnType<typeof boardWithActivePiece>[number][number],
) {
  if (cell === 'active') return activeCellClass;
  if (cell === 'ghost') return ghostCellClass;
  if (cell) return filledCellClass;

  return emptyCellClass;
}

function cellKindFor(
  cell: ReturnType<typeof boardWithActivePiece>[number][number],
) {
  if (cell === 'active') return 'active';
  if (cell === 'ghost') return 'ghost';
  if (cell) return 'filled';

  return 'empty';
}

type PiecePreviewProps = {
  ariaLabel: string;
  cellClassName: string;
  piece: TetrisPiece;
};

function PiecePreview({ ariaLabel, cellClassName, piece }: PiecePreviewProps) {
  return (
    <div
      className={previewGridClass}
      style={{
        gridTemplateColumns: `repeat(${piece.shape[0].length}, minmax(0, 1fr))`,
      }}
      role="img"
      aria-label={ariaLabel}
    >
      {piece.shape.flatMap((row, y) =>
        row.map((cell, x) => (
          <div
            key={`${x}-${y}`}
            className={joinClasses(
              cellClassName,
              cell ? activeCellClass : previewEmptyCellClass,
            )}
            data-cell-kind={cell ? 'next' : 'preview-empty'}
          />
        )),
      )}
    </div>
  );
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
