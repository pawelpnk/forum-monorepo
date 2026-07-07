import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent, ReactNode } from 'react';
import { joinClasses } from '../../../helpers/joinClasses';
import { Button } from '../../../ui/primitives/button/Button';
import {
  createInitialBrickBreakerState,
  paddleWidthForState,
  setBrickBreakerPaddleDirection,
  tickBrickBreaker,
} from './brickBreakerEngine';
import type {
  BrickBreakerBrick,
  BrickBreakerConfig,
  BrickBreakerPowerUpType,
  BrickBreakerState,
} from './brickBreakerEngine';

type Props = {
  config: BrickBreakerConfig;
  initialState?: BrickBreakerState;
  onGameOver: (score: number, metadata: Record<string, unknown>) => void;
  onGameReset?: () => void;
  onScoreChange: (score: number) => void;
};

type MovementInput = {
  left: boolean;
  right: boolean;
};

const wrapperClass = 'space-y-4';
const gameLayoutClass =
  'space-y-3 min-[1700px]:grid min-[1700px]:grid-cols-[minmax(0,1fr)_15rem] min-[1700px]:items-start min-[1700px]:gap-4 min-[1700px]:space-y-0';
const playAreaClass =
  'flex flex-col items-center gap-3 min-[1700px]:items-start';
const controlsClass =
  'grid w-full max-w-md grid-cols-4 gap-1 [&_button]:min-w-0 [&_button]:w-full [&_button]:px-1.5 [&_button]:text-xs sm:[&_button]:text-sm';
const boardFrameClass =
  'w-full max-w-5xl overflow-hidden rounded-lg border border-cyan-100/40 bg-zinc-950 shadow-lg shadow-cyan-950/20 xl:max-w-none dark:border-cyan-300/20';
const boardSvgClass = 'block h-auto w-full touch-none select-none';
const statusPanelClass =
  'flex max-w-full flex-wrap items-center gap-2 rounded-lg border border-zinc-300 bg-white p-2 dark:border-zinc-700 dark:bg-zinc-950';
const statsClass =
  'grid grid-cols-3 gap-x-3 rounded-md bg-zinc-50 px-2 py-1 dark:bg-zinc-900';
const statLabelClass =
  'text-[0.625rem] uppercase text-zinc-500 dark:text-zinc-400';
const statValueClass = 'text-xs font-semibold text-zinc-950 dark:text-zinc-50';
const statusClass =
  'rounded-md bg-zinc-100 px-2 py-1 text-xs font-medium text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300';
const sidePanelClass =
  'hidden w-full space-y-4 rounded-lg border border-zinc-300 bg-white p-3 dark:border-zinc-700 dark:bg-zinc-950 min-[1700px]:block';
const panelTitleClass =
  'text-xs font-semibold uppercase text-zinc-500 dark:text-zinc-400';
const sideStatsClass =
  'divide-y divide-zinc-200 text-sm text-zinc-700 dark:divide-zinc-800 dark:text-zinc-300';
const statRowClass = 'flex items-center justify-between gap-4 py-2';
const sideStatLabelClass = 'text-zinc-500 dark:text-zinc-400';
const sideStatValueClass =
  'text-right font-medium text-zinc-950 dark:text-zinc-50';
const touchControlsClass = 'grid w-full max-w-sm grid-cols-2 gap-2 lg:hidden';
const touchButtonClass =
  'flex h-14 touch-none select-none items-center justify-center rounded-lg border border-zinc-300 bg-white text-xl font-semibold text-zinc-950 shadow-sm transition active:scale-95 active:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:active:bg-zinc-800';

const keyDirections: Record<string, -1 | 1> = {
  ArrowLeft: -1,
  a: -1,
  A: -1,
  ArrowRight: 1,
  d: 1,
  D: 1,
};

export function BrickBreakerGame({
  config,
  initialState,
  onGameOver,
  onGameReset,
  onScoreChange,
}: Props) {
  const [state, setState] = useState(
    () => initialState ?? createInitialBrickBreakerState(config),
  );
  const reportedGameOverRef = useRef(false);
  const runEndReasonRef = useRef<'automatic' | 'manual'>('automatic');
  const movementInputRef = useRef<MovementInput>({ left: false, right: false });
  const lastFrameAtRef = useRef<number | null>(null);

  const setMovementInput = useCallback(
    (side: 'left' | 'right', pressed: boolean) => {
      movementInputRef.current = {
        ...movementInputRef.current,
        [side]: pressed,
      };

      const direction = directionFromInput(movementInputRef.current);
      setState((current) =>
        current.status === 'game_over'
          ? current
          : setBrickBreakerPaddleDirection(current, direction),
      );
    },
    [],
  );

  const clearMovementInput = useCallback(() => {
    movementInputRef.current = { left: false, right: false };
    setState((current) => setBrickBreakerPaddleDirection(current, 0));
  }, []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const direction = keyDirections[event.key];
      if (!direction) return;

      event.preventDefault();
      setMovementInput(direction === -1 ? 'left' : 'right', true);
    }

    function handleKeyUp(event: KeyboardEvent) {
      const direction = keyDirections[event.key];
      if (!direction) return;

      event.preventDefault();
      setMovementInput(direction === -1 ? 'left' : 'right', false);
    }

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', clearMovementInput);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', clearMovementInput);
    };
  }, [clearMovementInput, setMovementInput]);

  useEffect(() => {
    let frameId: number;

    function step(timestamp: number) {
      const previous = lastFrameAtRef.current ?? timestamp;
      const deltaMs = Math.min(Math.max(timestamp - previous, 0), 48);
      lastFrameAtRef.current = timestamp;

      setState((current) =>
        tickBrickBreaker(current, config, Math.random, deltaMs),
      );
      frameId = window.requestAnimationFrame(step);
    }

    frameId = window.requestAnimationFrame(step);

    return () => {
      window.cancelAnimationFrame(frameId);
      lastFrameAtRef.current = null;
    };
  }, [config]);

  useEffect(() => {
    onScoreChange(state.score);

    if (state.status !== 'game_over' || reportedGameOverRef.current) return;

    reportedGameOverRef.current = true;
    onGameOver(state.score, {
      run_end_reason: runEndReasonRef.current,
      level: state.level,
      board: state.boardName,
      lives: state.lives,
      bricks_cleared: state.bricksCleared,
    });
  }, [onGameOver, onScoreChange, state]);

  function startGame() {
    if (state.status === 'game_over') {
      const nextState = {
        ...createInitialBrickBreakerState(config),
        status: 'playing' as const,
      };

      movementInputRef.current = { left: false, right: false };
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

    setState((current) =>
      current.status === 'game_over'
        ? current
        : { ...current, status: 'playing' },
    );
  }

  function pauseGame() {
    movementInputRef.current = { left: false, right: false };
    setState((current) =>
      current.status === 'playing'
        ? {
            ...current,
            status: 'paused',
            paddle: { ...current.paddle, direction: 0 },
          }
        : current,
    );
  }

  function restartGame() {
    const nextState = createInitialBrickBreakerState(config);

    movementInputRef.current = { left: false, right: false };
    reportedGameOverRef.current = false;
    runEndReasonRef.current = 'automatic';
    onGameReset?.();
    setState(nextState);
    onScoreChange(nextState.score);
  }

  function endRun() {
    if (state.status === 'game_over') return;
    if (!window.confirm('End this run and submit your current score?')) return;

    movementInputRef.current = { left: false, right: false };
    runEndReasonRef.current = 'manual';
    setState((current) => ({
      ...current,
      status: 'game_over',
      paddle: { ...current.paddle, direction: 0 },
    }));
  }

  const paddleWidth = paddleWidthForState(state, config);
  const activeEffects =
    state.effects.length > 0
      ? state.effects.map((effect) => powerUpLabel(effect.type)).join(', ')
      : 'None';

  return (
    <div className={wrapperClass}>
      <div
        className={controlsClass}
        role="group"
        aria-label={`${config.title} controls`}
      >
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
      </div>

      <div className={gameLayoutClass}>
        <div className={playAreaClass}>
          <div
            className={statusPanelClass}
            role="group"
            aria-label={`${config.title} status`}
          >
            <dl className={statsClass} aria-label={`${config.title} stats`}>
              <div>
                <dt className={statLabelClass}>Score</dt>
                <dd className={statValueClass}>{state.score}</dd>
              </div>
              <div>
                <dt className={statLabelClass}>Lives</dt>
                <dd className={statValueClass}>{state.lives}</dd>
              </div>
              <div>
                <dt className={statLabelClass}>{config.boardNoun}</dt>
                <dd className={statValueClass}>{state.level}</dd>
              </div>
            </dl>

            <span className={statusClass}>{state.status}</span>
          </div>

          <div className={boardFrameClass}>
            <svg
              className={boardSvgClass}
              viewBox={`0 0 ${state.boardWidth} ${state.boardHeight}`}
              role="img"
              aria-label={`${config.title} board`}
            >
              <defs>
                <linearGradient
                  id={`${config.variant}-board-gradient`}
                  x1="0"
                  x2="1"
                  y1="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor={config.colors.backgroundAccent}
                  />
                  <stop offset="54%" stopColor={config.colors.background} />
                  <stop offset="100%" stopColor="#020617" />
                </linearGradient>
                <linearGradient
                  id={`${config.variant}-paddle-gradient`}
                  x1="0"
                  x2="1"
                  y1="0"
                  y2="0"
                >
                  <stop offset="0%" stopColor={config.colors.paddleAccent} />
                  <stop offset="48%" stopColor={config.colors.paddle} />
                  <stop offset="100%" stopColor={config.colors.paddleAccent} />
                </linearGradient>
                <radialGradient id={`${config.variant}-ball-gradient`}>
                  <stop offset="0%" stopColor="#fff7ed" />
                  <stop offset="58%" stopColor={config.colors.ball} />
                  <stop offset="100%" stopColor={config.colors.ballGlow} />
                </radialGradient>
                <filter
                  id={`${config.variant}-soft-glow`}
                  x="-40%"
                  y="-40%"
                  width="180%"
                  height="180%"
                >
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              <rect
                width={state.boardWidth}
                height={state.boardHeight}
                fill={`url(#${config.variant}-board-gradient)`}
              />
              <path
                d={`M 0 ${state.boardHeight * 0.68} H ${state.boardWidth}`}
                stroke={config.colors.grid}
                strokeDasharray="6 12"
                strokeOpacity="0.32"
              />
              <rect
                x="1"
                y="1"
                width={state.boardWidth - 2}
                height={state.boardHeight - 2}
                fill="none"
                stroke={config.colors.wall}
                strokeWidth="2"
              />

              {state.bricks.map((brick) => (
                <BrickShape key={brick.id} brick={brick} config={config} />
              ))}

              {state.powerUps.map((powerUp) => (
                <g
                  key={powerUp.id}
                  data-power-up-type={powerUp.type}
                  data-testid={`${config.variant}-power-up`}
                >
                  <rect
                    x={powerUp.x}
                    y={powerUp.y}
                    width={powerUp.width}
                    height={powerUp.height}
                    rx="7.5"
                    fill={config.colors.powerUps[powerUp.type]}
                    stroke="#ffffff"
                    strokeOpacity="0.74"
                    strokeWidth="1"
                  />
                  <text
                    x={powerUp.x + powerUp.width / 2}
                    y={powerUp.y + powerUp.height / 2 + 3.5}
                    fill={config.colors.powerUpText}
                    fontSize="8"
                    fontWeight="700"
                    textAnchor="middle"
                  >
                    {powerUpSymbol(powerUp.type)}
                  </text>
                </g>
              ))}

              <rect
                data-testid={`${config.variant}-paddle`}
                data-paddle-direction={state.paddle.direction}
                x={state.paddle.x}
                y={state.paddle.y}
                width={paddleWidth}
                height={state.paddle.height}
                rx="6"
                fill={`url(#${config.variant}-paddle-gradient)`}
              />
              <circle
                data-testid={`${config.variant}-ball`}
                cx={state.ball.x}
                cy={state.ball.y}
                r={state.ball.radius}
                fill={`url(#${config.variant}-ball-gradient)`}
                filter={`url(#${config.variant}-soft-glow)`}
              />
            </svg>
          </div>

          <div
            className={touchControlsClass}
            role="group"
            aria-label={`${config.title} touch controls`}
          >
            <TouchMoveButton
              ariaLabel="Move left"
              onHold={() => setMovementInput('left', true)}
              onStop={() => setMovementInput('left', false)}
            >
              ←
            </TouchMoveButton>
            <TouchMoveButton
              ariaLabel="Move right"
              onHold={() => setMovementInput('right', true)}
              onStop={() => setMovementInput('right', false)}
            >
              →
            </TouchMoveButton>
          </div>
        </div>

        <aside
          className={sidePanelClass}
          aria-label={`${config.title} details`}
        >
          <section>
            <h2 className={panelTitleClass}>{state.boardName}</h2>
            <dl className={sideStatsClass}>
              <div className={statRowClass}>
                <dt className={sideStatLabelClass}>Status:</dt>
                <dd className={sideStatValueClass}>{state.status}</dd>
              </div>
              <div className={statRowClass}>
                <dt className={sideStatLabelClass}>Lives:</dt>
                <dd className={sideStatValueClass}>{state.lives}</dd>
              </div>
              <div className={statRowClass}>
                <dt className={sideStatLabelClass}>Bricks:</dt>
                <dd className={sideStatValueClass}>{state.bricks.length}</dd>
              </div>
              <div className={statRowClass}>
                <dt className={sideStatLabelClass}>Power-up:</dt>
                <dd className={sideStatValueClass}>{activeEffects}</dd>
              </div>
            </dl>
          </section>
        </aside>
      </div>
    </div>
  );
}

function BrickShape({
  brick,
  config,
}: {
  brick: BrickBreakerBrick;
  config: BrickBreakerConfig;
}) {
  const fill =
    config.colors.bricks[brick.colorIndex] ?? config.colors.bricks[0];
  const opacity = 0.76 + (brick.strength / brick.maxStrength) * 0.24;

  return (
    <g data-brick-id={brick.id} data-brick-strength={brick.strength}>
      <rect
        x={brick.x}
        y={brick.y}
        width={brick.width}
        height={brick.height}
        rx="4"
        fill={fill}
        opacity={opacity}
        stroke={config.colors.brickStroke}
        strokeOpacity="0.34"
        strokeWidth="1"
      />
      {brick.strength > 1 && (
        <path
          d={`M ${brick.x + 6} ${brick.y + brick.height - 5} H ${
            brick.x + brick.width - 6
          }`}
          stroke={config.colors.brickStroke}
          strokeLinecap="round"
          strokeOpacity="0.58"
          strokeWidth="2"
        />
      )}
    </g>
  );
}

type TouchMoveButtonProps = {
  ariaLabel: string;
  children: ReactNode;
  onHold: () => void;
  onStop: () => void;
};

function TouchMoveButton({
  ariaLabel,
  children,
  onHold,
  onStop,
}: TouchMoveButtonProps) {
  const handledPointerRef = useRef(false);

  function handlePointerDown(event: PointerEvent<HTMLButtonElement>) {
    handledPointerRef.current = true;
    event.preventDefault();
    onHold();
  }

  function handlePointerEnd(event: PointerEvent<HTMLButtonElement>) {
    event.preventDefault();
    onStop();
  }

  function handleClick() {
    if (handledPointerRef.current) {
      handledPointerRef.current = false;
      return;
    }

    onHold();
    onStop();
  }

  return (
    <button
      aria-label={ariaLabel}
      className={joinClasses(touchButtonClass)}
      onClick={handleClick}
      onPointerCancel={handlePointerEnd}
      onPointerDown={handlePointerDown}
      onPointerLeave={handlePointerEnd}
      onPointerUp={handlePointerEnd}
      type="button"
    >
      {children}
    </button>
  );
}

function directionFromInput(input: MovementInput): -1 | 0 | 1 {
  if (input.left === input.right) return 0;

  return input.left ? -1 : 1;
}

function powerUpLabel(type: BrickBreakerPowerUpType): string {
  switch (type) {
    case 'larger_paddle':
      return 'Large paddle';
    case 'smaller_paddle':
      return 'Small paddle';
    case 'slow_ball':
      return 'Slow ball';
    case 'extra_life':
      return 'Extra life';
    default:
      return type;
  }
}

function powerUpSymbol(type: BrickBreakerPowerUpType): string {
  switch (type) {
    case 'larger_paddle':
      return 'L+';
    case 'smaller_paddle':
      return 'S-';
    case 'slow_ball':
      return 'SL';
    case 'extra_life':
      return '+1';
    default:
      return '?';
  }
}
