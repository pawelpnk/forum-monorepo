import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { joinClasses } from '../../../helpers/joinClasses';
import { Button } from '../../../ui/primitives/button/Button';
import {
  changeDirection,
  createInitialSnakeState,
  nextSnakeState,
} from '../../../utils/games/snake/snakeEngine';
import { boardCells } from '../../../utils/games/snake/snakeBoardView';
import type { SnakeDirection } from '../../../utils/games/snake/snakeTypes';
import {
  wrapperClass,
  playAreaClass,
  controlsClass,
  boardClass,
  cellClass,
  snakeCellClassFor,
  statusClass,
  mobileInfoClass,
  mobileStatsClass,
  mobileStatusClass,
  mobileStatLabelClass,
  mobileStatValueClass,
  touchControlsClass,
  touchControlsGridClass,
  touchControlsBottomClass,
  touchSpacerClass,
  touchWideButtonClass,
} from '../../../styles/games/SnakeGame';
import { GameTouchControlButton } from '../GameTouchControlButton';

type Props = {
  onGameOver: (score: number, metadata: Record<string, unknown>) => void;
  onScoreChange: (score: number) => void;
  boardWidth?: number;
  boardHeight?: number;
};

const SNAKE_TICK_MS = 220;

const KEY_DIRECTIONS: Record<string, SnakeDirection> = {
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

const RESUME_LABEL = 'Resume';
const START_LABEL = 'Start';
const PAUSE_LABEL = 'Pause';
const RESTART_LABEL = 'Restart';

const STATUS_PREFIX_LABEL = 'Status:';
const COMPACT_GAME_STATUS_LABEL = 'Compact game status';
const SNAKE_STATS_LABEL = 'Snake stats';
const SCORE_LABEL = 'Score';
const LENGTH_LABEL = 'Length';
const BOARD_LABEL = 'Board';
const SNAKE_BOARD_LABEL = 'Snake board';
const TOUCH_CONTROLS_LABEL = 'Touch controls';

const MOVE_UP_LABEL = 'Move up';
const MOVE_DOWN_LABEL = 'Move down';
const MOVE_LEFT_LABEL = 'Move left';
const MOVE_RIGHT_LABEL = 'Move right';
const START_GAME_LABEL = 'Start game';
const RESUME_GAME_LABEL = 'Resume game';
const PAUSE_GAME_LABEL = 'Pause game';
const RESTART_GAME_LABEL = 'Restart game';

const UP_ARROW_LABEL = '↑';
const DOWN_ARROW_LABEL = '↓';
const LEFT_ARROW_LABEL = '←';
const RIGHT_ARROW_LABEL = '→';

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
      const direction = KEY_DIRECTIONS[event.key];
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
    }, SNAKE_TICK_MS);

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
  const startButtonLabel =
    state.status === 'paused' ? RESUME_LABEL : START_LABEL;
  const statusLabel = `${STATUS_PREFIX_LABEL} ${state.status}`;
  const boardSizeLabel = `${state.boardWidth}x${state.boardHeight}`;
  const touchPauseAriaLabel =
    state.status === 'paused'
      ? RESUME_GAME_LABEL
      : state.status === 'ready'
        ? START_GAME_LABEL
        : PAUSE_GAME_LABEL;
  const touchPauseTitle =
    state.status === 'paused'
      ? RESUME_LABEL
      : state.status === 'ready'
        ? START_LABEL
        : PAUSE_LABEL;
  const touchPauseLabel =
    state.status === 'paused'
      ? RESUME_LABEL
      : state.status === 'ready'
        ? START_LABEL
        : PAUSE_LABEL;
  const boardStyle = {
    gridTemplateColumns: `repeat(${state.boardWidth}, minmax(0, 1fr))`,
  };

  function startGame() {
    setState((current) => ({
      ...current,
      status: 'playing',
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
          {startButtonLabel}
        </Button>
        <Button variant="secondary" size="sm" onClick={pauseGame}>
          {PAUSE_LABEL}
        </Button>
        <Button variant="secondary" size="sm" onClick={restartGame}>
          {RESTART_LABEL}
        </Button>
        <span className={statusClass}>{statusLabel}</span>
      </div>

      <div className={playAreaClass}>
        <div
          className={mobileInfoClass}
          role="group"
          aria-label={COMPACT_GAME_STATUS_LABEL}
        >
          <dl className={mobileStatsClass} aria-label={SNAKE_STATS_LABEL}>
            <div>
              <dt className={mobileStatLabelClass}>{SCORE_LABEL}</dt>
              <dd className={mobileStatValueClass}>{state.score}</dd>
            </div>
            <div>
              <dt className={mobileStatLabelClass}>{LENGTH_LABEL}</dt>
              <dd className={mobileStatValueClass}>{state.snake.length}</dd>
            </div>
            <div>
              <dt className={mobileStatLabelClass}>{BOARD_LABEL}</dt>
              <dd className={mobileStatValueClass}>{boardSizeLabel}</dd>
            </div>
          </dl>

          <span className={mobileStatusClass}>{state.status}</span>
        </div>

        <div
          className={boardClass}
          style={boardStyle}
          role="grid"
          aria-label={SNAKE_BOARD_LABEL}
        >
          {cells.map((cell) => {
            const cellKey = `${cell.position.x}-${cell.position.y}`;
            const cellClassName = joinClasses(
              cellClass,
              snakeCellClassFor(cell.kind),
            );

            return (
              <div
                key={cellKey}
                className={cellClassName}
                data-cell-kind={cell.kind}
                role="gridcell"
              />
            );
          })}
        </div>

        <div
          className={touchControlsClass}
          role="group"
          aria-label={TOUCH_CONTROLS_LABEL}
        >
          <div className={touchControlsGridClass}>
            <span className={touchSpacerClass} aria-hidden="true" />
            <GameTouchControlButton
              ariaLabel={MOVE_UP_LABEL}
              title={MOVE_UP_LABEL}
              onAction={moveUp}
            >
              {UP_ARROW_LABEL}
            </GameTouchControlButton>
            <span className={touchSpacerClass} aria-hidden="true" />

            <GameTouchControlButton
              ariaLabel={MOVE_LEFT_LABEL}
              title={MOVE_LEFT_LABEL}
              onAction={moveLeft}
            >
              {LEFT_ARROW_LABEL}
            </GameTouchControlButton>
            <GameTouchControlButton
              ariaLabel={MOVE_DOWN_LABEL}
              title={MOVE_DOWN_LABEL}
              onAction={moveDown}
            >
              {DOWN_ARROW_LABEL}
            </GameTouchControlButton>
            <GameTouchControlButton
              ariaLabel={MOVE_RIGHT_LABEL}
              title={MOVE_RIGHT_LABEL}
              onAction={moveRight}
            >
              {RIGHT_ARROW_LABEL}
            </GameTouchControlButton>
          </div>

          <div className={touchControlsBottomClass}>
            <GameTouchControlButton
              ariaLabel={touchPauseAriaLabel}
              title={touchPauseTitle}
              className={touchWideButtonClass}
              onAction={togglePause}
            >
              {touchPauseLabel}
            </GameTouchControlButton>
            <GameTouchControlButton
              ariaLabel={RESTART_GAME_LABEL}
              title={RESTART_LABEL}
              className={touchWideButtonClass}
              onAction={restartGame}
            >
              {RESTART_LABEL}
            </GameTouchControlButton>
          </div>
        </div>
      </div>
    </div>
  );
}
