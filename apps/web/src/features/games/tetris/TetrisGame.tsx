import { useEffect, useMemo, useRef, useState } from 'react';
import { joinClasses } from '../../../helpers/joinClasses';
import { Button } from '../../../ui/primitives/button/Button';
import { boardWithActivePiece } from './tetrisBoardView';
import {
  createInitialTetrisState,
  dropPiece,
  movePiece,
  rotatePiece,
  tickTetris,
} from './tetrisEngine';

type Props = {
  onGameOver: (score: number, metadata: Record<string, unknown>) => void;
  onScoreChange: (score: number) => void;
};

const wrapperClass = 'space-y-4';
const gameLayoutClass =
  'grid gap-4 lg:grid-cols-[auto_minmax(12rem,16rem)] lg:items-start';
const controlsClass = 'flex flex-wrap items-center gap-2';
const boardClass =
  'grid w-fit rounded-lg border-2 border-zinc-400 bg-zinc-100 p-1.5 shadow-sm dark:border-zinc-600 dark:bg-zinc-950 sm:p-2';
const cellClass =
  'h-5 w-5 border border-zinc-300 sm:h-6 sm:w-6 lg:h-7 lg:w-7 dark:border-zinc-700';
const emptyCellClass = 'bg-white dark:bg-zinc-900';
const filledCellClass = 'bg-sky-500 dark:bg-sky-400';
const activeCellClass = 'bg-amber-300 dark:bg-amber-300';
const ghostCellClass =
  'border-amber-500/80 bg-amber-300/20 dark:border-amber-200/70 dark:bg-amber-200/15';
const sidePanelClass =
  'w-full max-w-sm space-y-4 rounded-lg border border-zinc-300 bg-white p-3 dark:border-zinc-700 dark:bg-zinc-950 lg:w-56';
const panelSectionClass = 'space-y-2';
const panelTitleClass =
  'text-xs font-semibold uppercase text-zinc-500 dark:text-zinc-400';
const previewWrapperClass =
  'flex min-h-24 items-center justify-center rounded-md border border-zinc-300 bg-zinc-50 p-3 dark:border-zinc-700 dark:bg-zinc-900';
const previewGridClass = 'grid w-fit';
const previewCellClass =
  'h-5 w-5 border border-zinc-300 sm:h-6 sm:w-6 dark:border-zinc-700';
const previewEmptyCellClass = 'border-transparent bg-transparent';
const statsClass =
  'divide-y divide-zinc-200 text-sm text-zinc-700 dark:divide-zinc-800 dark:text-zinc-300';
const statRowClass = 'flex items-center justify-between gap-4 py-2';
const statLabelClass = 'text-zinc-500 dark:text-zinc-400';
const statValueClass = 'font-medium text-zinc-950 dark:text-zinc-50';
const toggleLabelClass =
  'flex w-fit items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300';
const checkboxClass = 'h-4 w-4 accent-zinc-950 dark:accent-zinc-100';

const movementKeys = ['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', ' '];

export function TetrisGame({ onGameOver, onScoreChange }: Props) {
  const [state, setState] = useState(() => createInitialTetrisState('T', 'O'));
  const [showLandingGuide, setShowLandingGuide] = useState(true);
  const reportedGameOverRef = useRef(false);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (!movementKeys.includes(event.key)) return;

      event.preventDefault();

      setState((current) => {
        if (current.status !== 'playing') return current;

        switch (event.key) {
          case 'ArrowLeft':
            return movePiece(current, -1, 0);
          case 'ArrowRight':
            return movePiece(current, 1, 0);
          case 'ArrowDown':
            return tickTetris(current);
          case 'ArrowUp':
            return rotatePiece(current);
          case ' ':
            return dropPiece(current);
          default:
            return current;
        }
      });
    }

    window.addEventListener('keydown', handleKeyDown);

    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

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
      lines: state.lines,
      level: state.level,
    });
  }, [onGameOver, onScoreChange, state]);

  const visibleBoard = useMemo(
    () => boardWithActivePiece(state, { showGhost: showLandingGuide }),
    [showLandingGuide, state],
  );

  function startGame() {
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
    setState(nextState);
    onScoreChange(nextState.score);
  }

  return (
    <div className={wrapperClass}>
      <div className={gameLayoutClass}>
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

        <aside className={sidePanelClass} aria-label="Tetris details">
          <section className={panelSectionClass}>
            <h2 className={panelTitleClass}>Next</h2>
            <div className={previewWrapperClass}>
              <div
                className={previewGridClass}
                style={{
                  gridTemplateColumns: `repeat(${state.nextPiece.shape[0].length}, minmax(0, 1fr))`,
                }}
                role="img"
                aria-label={`Next piece: ${state.nextPiece.type}`}
              >
                {state.nextPiece.shape.flatMap((row, y) =>
                  row.map((cell, x) => (
                    <div
                      key={`${x}-${y}`}
                      className={joinClasses(
                        previewCellClass,
                        cell ? activeCellClass : previewEmptyCellClass,
                      )}
                      data-cell-kind={cell ? 'next' : 'preview-empty'}
                    />
                  )),
                )}
              </div>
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
