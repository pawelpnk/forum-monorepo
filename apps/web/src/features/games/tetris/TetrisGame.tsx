import { useEffect, useMemo, useRef, useState } from 'react';
import { joinClasses } from '../../../helpers/joinClasses';
import { Button } from '../../../ui/primitives/button/Button';
import {
  createInitialTetrisState,
  dropPiece,
  movePiece,
  rotatePiece,
  tickTetris,
} from './tetrisEngine';
import type { TetrisCell, TetrisState } from './tetrisTypes';

type Props = {
  onGameOver: (score: number, metadata: Record<string, unknown>) => void;
  onScoreChange: (score: number) => void;
};

const wrapperClass = 'space-y-4';
const controlsClass = 'flex flex-wrap items-center gap-2';
const boardClass =
  'grid w-fit rounded-lg border border-zinc-300 bg-zinc-900 p-2 dark:border-zinc-800';
const cellClass = 'h-4 w-4 border border-zinc-800 sm:h-5 sm:w-5';
const emptyCellClass = 'bg-zinc-950';
const filledCellClass = 'bg-sky-400';
const activeCellClass = 'bg-amber-300';
const statusClass = 'text-sm text-zinc-600 dark:text-zinc-400';

export function TetrisGame({ onGameOver, onScoreChange }: Props) {
  const [state, setState] = useState(() => createInitialTetrisState('T'));
  const reportedGameOverRef = useRef(false);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setState((current) => movePiece(current, -1, 0));
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        setState((current) => movePiece(current, 1, 0));
      }
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setState((current) => tickTetris(current));
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault();
        setState((current) => rotatePiece(current));
      }
      if (event.key === ' ') {
        event.preventDefault();
        setState((current) => dropPiece(current));
      }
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

  const visibleBoard = useMemo(() => boardWithActivePiece(state), [state]);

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
    const nextState = createInitialTetrisState('T');
    reportedGameOverRef.current = false;
    setState(nextState);
    onScoreChange(nextState.score);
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
        <span className={statusClass}>
          Status: {state.status} · Lines: {state.lines} · Level: {state.level}
        </span>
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
              className={joinClasses(
                cellClass,
                cell === 'active'
                  ? activeCellClass
                  : cell
                    ? filledCellClass
                    : emptyCellClass,
              )}
              role="gridcell"
            />
          )),
        )}
      </div>
    </div>
  );
}

function boardWithActivePiece(
  state: TetrisState,
): Array<Array<TetrisCell | 'active'>> {
  const board: Array<Array<TetrisCell | 'active'>> = state.board.map((row) => [
    ...row,
  ]);

  state.activePiece.shape.forEach((row, y) => {
    row.forEach((cell, x) => {
      if (!cell) return;

      const boardY = state.activePiece.position.y + y;
      const boardX = state.activePiece.position.x + x;
      if (board[boardY]) board[boardY][boardX] = 'active';
    });
  });

  return board;
}
