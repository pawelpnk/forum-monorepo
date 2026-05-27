import { useEffect, useMemo, useRef, useState } from 'react';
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
  onScoreChange: (score: number) => void;
  boardWidth?: number;
  boardHeight?: number;
};

const wrapperClass = 'space-y-4';
const controlsClass = 'flex flex-wrap items-center gap-2';
const boardClass =
  'grid w-fit rounded-lg border border-zinc-300 bg-zinc-900 p-2 dark:border-zinc-800';
const cellClass = 'h-4 w-4 border border-zinc-800 sm:h-5 sm:w-5';
const emptyCellClass = 'bg-zinc-950';
const snakeCellClass = 'bg-emerald-400';
const foodCellClass = 'bg-rose-500';
const statusClass = 'text-sm text-zinc-600 dark:text-zinc-400';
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
  onScoreChange,
  boardWidth = 20,
  boardHeight = 20,
}: Props) {
  const [state, setState] = useState(() =>
    createInitialSnakeState(boardWidth, boardHeight),
  );
  const reportedGameOverRef = useRef(false);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const direction = keyDirections[event.key];
      if (!direction) return;

      event.preventDefault();
      setState((current) => changeDirection(current, direction));
    }

    window.addEventListener('keydown', handleKeyDown);

    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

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
      length: state.snake.length,
      board_width: state.boardWidth,
      board_height: state.boardHeight,
    });
  }, [onGameOver, onScoreChange, state]);

  const cells = useMemo(() => boardCells(state), [state]);

  function startGame() {
    setState((current) => ({
      ...current,
      status: current.status === 'paused' ? 'playing' : 'playing',
    }));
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
        <span className={statusClass}>Status: {state.status}</span>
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
            className={joinClasses(
              cellClass,
              cell.kind === 'snake'
                ? snakeCellClass
                : cell.kind === 'food'
                  ? foodCellClass
                  : emptyCellClass,
            )}
            role="gridcell"
          />
        ))}
      </div>
    </div>
  );
}
