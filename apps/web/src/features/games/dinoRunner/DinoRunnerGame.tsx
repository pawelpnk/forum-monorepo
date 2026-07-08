import { useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties, MouseEvent, PointerEvent, ReactNode } from 'react';
import { joinClasses } from '../../../helpers/joinClasses';
import { Button } from '../../../ui/primitives/button/Button';
import {
  DINO_BOARD,
  DINO_PHYSICS,
  advanceDinoState,
  createInitialDinoState,
  endDinoRun,
  effectiveDinoThemeForMode,
  getDisplayScore,
  jumpDino,
  pauseDinoRun,
  setDinoDucking,
  startDinoRun,
} from './dinoRunnerEngine';
import type {
  DinoCloud,
  DinoObstacle,
  DinoPlayer,
  DinoThemeMode,
} from './dinoRunnerEngine';

type Props = {
  onGameOver: (score: number, metadata: Record<string, unknown>) => void;
  onGameReset?: () => void;
  onScoreChange: (score: number) => void;
};

const wrapperClass = 'space-y-4';
const controlsClass = 'flex flex-wrap items-center gap-2';
const statusClass = 'text-sm text-zinc-600 dark:text-zinc-400';
const themeControlClass =
  'flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-sm text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300';
const themeLabelClass = 'text-xs font-semibold uppercase text-zinc-500 dark:text-zinc-400';
const themeSelectClass =
  'rounded-md border border-zinc-300 bg-white px-2 py-1 text-sm font-medium text-zinc-950 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50';
const boardClass =
  'relative aspect-[16/7] w-full max-w-[58rem] touch-manipulation overflow-hidden rounded-2xl border shadow-sm outline-none transition-colors select-none sm:aspect-[3/1]';
const dayBoardClass =
  'border-sky-200 bg-gradient-to-b from-sky-100 via-white to-emerald-50 text-zinc-950';
const nightBoardClass =
  'border-indigo-500/40 bg-gradient-to-b from-zinc-950 via-indigo-950 to-zinc-900 text-zinc-50';
const statsClass =
  'grid gap-2 rounded-xl border border-zinc-200 bg-white p-3 text-sm dark:border-zinc-800 dark:bg-zinc-950 sm:grid-cols-4';
const statLabelClass =
  'block text-[0.625rem] font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400';
const statValueClass = 'font-semibold text-zinc-950 dark:text-zinc-50';
const mobileControlsClass = 'grid w-full max-w-sm grid-cols-2 gap-2 lg:hidden';
const touchButtonClass =
  'flex min-h-14 touch-none select-none items-center justify-center rounded-xl border border-zinc-300 bg-white px-4 py-3 text-base font-semibold text-zinc-950 shadow-sm transition active:scale-[0.98] active:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:active:bg-zinc-800';
const groundClass =
  'absolute left-0 right-0 h-8 border-t-2 border-current opacity-80';
const cloudClass =
  'absolute rounded-full bg-white/80 shadow-[24px_5px_0_-6px_currentColor,52px_-2px_0_-10px_currentColor] text-white/70 dark:bg-slate-200/28 dark:text-slate-200/20';
const runnerClass =
  'absolute z-20 text-emerald-700 [image-rendering:pixelated] transition-[height,width] duration-75 dark:text-emerald-200';
const runnerSvgClass = 'block h-full w-full overflow-visible';
const runnerBodyFill = 'fill-emerald-600 dark:fill-emerald-300';
const runnerAccentFill = 'fill-current';
const runnerFootFill = 'fill-emerald-800 dark:fill-emerald-100';
const runnerEyeFill = 'fill-zinc-950';
const obstacleBaseClass = 'absolute z-10 [image-rendering:pixelated]';
const cactusBlockClass =
  'absolute bottom-0 rounded-sm bg-fuchsia-700 shadow-[inset_0_-5px_0_rgba(0,0,0,0.18)] dark:bg-fuchsia-300';
const rockBlockClass =
  'absolute bottom-0 rounded-md bg-orange-700 shadow-[inset_0_-5px_0_rgba(0,0,0,0.18)] dark:bg-orange-300';
const birdBodyClass =
  'absolute left-[18%] top-[36%] h-[38%] w-[58%] rounded-full bg-rose-600 dark:bg-rose-300';
const birdWingClass =
  'absolute left-[30%] top-[8%] h-[34%] w-[46%] rounded-t-full bg-rose-700 dark:bg-rose-200';
const birdBeakClass =
  'absolute right-0 top-[45%] h-[18%] w-[20%] rounded-sm bg-amber-500';
const flashClass =
  'absolute right-5 top-5 rounded-full border border-current bg-white/75 px-3 py-1 text-xs font-bold text-zinc-950 shadow-sm dark:bg-zinc-950/70 dark:text-zinc-50';

const jumpKeys = new Set([' ', 'ArrowUp', 'w', 'W']);
const duckKeys = new Set(['ArrowDown', 's', 'S']);

export function DinoRunnerGame({
  onGameOver,
  onGameReset,
  onScoreChange,
}: Props) {
  const [state, setState] = useState(createInitialDinoState);
  const [themeMode, setThemeMode] = useState<DinoThemeMode>('mixed');
  const frameRef = useRef<number | null>(null);
  const lastFrameAtRef = useRef<number | null>(null);
  const reportedGameOverRef = useRef(false);
  const runEndReasonRef = useRef<'automatic' | 'manual'>('automatic');
  const score = getDisplayScore(state);
  const effectiveTheme = effectiveDinoThemeForMode(themeMode, state.theme);
  const backgroundLabel =
    themeMode === 'mixed' ? `mixed (${effectiveTheme})` : themeMode;

  const jump = useCallback(() => {
    setState((current) => jumpDino(current));
  }, []);

  const setDucking = useCallback((ducking: boolean) => {
    setState((current) => setDinoDucking(current, ducking));
  }, []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (!jumpKeys.has(event.key) && !duckKeys.has(event.key)) return;

      event.preventDefault();

      if (jumpKeys.has(event.key)) {
        jump();
        return;
      }

      setDucking(true);
    }

    function handleKeyUp(event: KeyboardEvent) {
      if (!duckKeys.has(event.key)) return;

      event.preventDefault();
      setDucking(false);
    }

    function handleBlur() {
      setDucking(false);
    }

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, [jump, setDucking]);

  useEffect(() => {
    if (state.status !== 'running') {
      lastFrameAtRef.current = null;
      return undefined;
    }

    function frame(timestamp: number) {
      const lastFrameAt = lastFrameAtRef.current ?? timestamp;
      lastFrameAtRef.current = timestamp;
      setState((current) =>
        advanceDinoState(current, timestamp - lastFrameAt),
      );
      frameRef.current = window.requestAnimationFrame(frame);
    }

    frameRef.current = window.requestAnimationFrame(frame);

    return () => {
      if (frameRef.current !== null) {
        window.cancelAnimationFrame(frameRef.current);
      }
      frameRef.current = null;
    };
  }, [state.status]);

  useEffect(() => {
    onScoreChange(score);

    if (state.status !== 'game_over' || reportedGameOverRef.current) return;

    reportedGameOverRef.current = true;
    onGameOver(score, {
      distance: Math.round(state.distance),
      max_speed: Math.round(state.speed),
      obstacle_count: state.obstacles.length,
      run_end_reason: runEndReasonRef.current,
      theme: state.theme,
    });
  }, [onGameOver, onScoreChange, score, state]);

  const boardClasses = joinClasses(
    boardClass,
    effectiveTheme === 'night' ? nightBoardClass : dayBoardClass,
  );
  const speedLabel = `${Math.round(state.speed)} px/s`;

  function startGame() {
    if (state.status === 'ready' || state.status === 'game_over') {
      reportedGameOverRef.current = false;
      runEndReasonRef.current = 'automatic';
      onGameReset?.();
    }

    setState((current) => startDinoRun(current));
  }

  function pauseGame() {
    setState((current) => pauseDinoRun(current));
  }

  function restartGame() {
    const nextState = createInitialDinoState();

    reportedGameOverRef.current = false;
    runEndReasonRef.current = 'automatic';
    onGameReset?.();
    setState(nextState);
    onScoreChange(0);
  }

  function endRun() {
    if (state.status === 'game_over') return;
    if (!window.confirm('End this run and submit your current score?')) return;

    runEndReasonRef.current = 'manual';
    setState((current) => endDinoRun(current));
  }

  function handleBoardPointerDown(event: PointerEvent<HTMLDivElement>) {
    event.preventDefault();
    jump();
  }

  return (
    <div className={wrapperClass}>
      <div
        className={controlsClass}
        role="group"
        aria-label="Dino Runner controls"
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
        <label className={themeControlClass}>
          <span className={themeLabelClass}>Background</span>
          <select
            aria-label="Background mode"
            className={themeSelectClass}
            value={themeMode}
            onChange={(event) =>
              setThemeMode(event.target.value as DinoThemeMode)
            }
          >
            <option value="mixed">Mixed</option>
            <option value="day">Day</option>
            <option value="night">Night</option>
          </select>
        </label>
        <span className={statusClass}>Status: {state.status}</span>
      </div>

      <div
        className={boardClasses}
        data-theme={effectiveTheme}
        onPointerDown={handleBoardPointerDown}
        role="application"
        aria-label="Dino Runner board"
        tabIndex={0}
      >
        {state.clouds.map((cloud) => (
          <CloudView key={cloud.id} cloud={cloud} />
        ))}
        <GroundView />
        {state.obstacles.map((obstacle) => (
          <ObstacleView key={obstacle.id} obstacle={obstacle} />
        ))}
        <RunnerView player={state.player} />
        {state.milestoneFlashMs > 0 && (
          <div className={flashClass}>100 point pace</div>
        )}
      </div>

      <div className={mobileControlsClass} role="group" aria-label="Touch run controls">
        <TouchButton ariaLabel="Jump" onAction={jump}>
          Jump
        </TouchButton>
        <DuckButton onDuckStart={() => setDucking(true)} onDuckEnd={() => setDucking(false)} />
      </div>

      <dl className={statsClass} aria-label="Dino Runner stats">
        <div>
          <dt className={statLabelClass}>Score</dt>
          <dd className={statValueClass}>{score}</dd>
        </div>
        <div>
          <dt className={statLabelClass}>Speed</dt>
          <dd className={statValueClass}>{speedLabel}</dd>
        </div>
        <div>
          <dt className={statLabelClass}>Background</dt>
          <dd className={statValueClass}>{backgroundLabel}</dd>
        </div>
        <div>
          <dt className={statLabelClass}>Obstacles</dt>
          <dd className={statValueClass}>{state.obstacles.length}</dd>
        </div>
      </dl>
    </div>
  );
}

function RunnerView({ player }: { player: DinoPlayer }) {
  const visualWidth = player.ducking ? 66 : 52;
  const visualHeight = player.ducking ? 38 : 64;
  const hitboxWidth = player.ducking
    ? DINO_PHYSICS.duckHitboxWidth
    : DINO_PHYSICS.playerHitboxWidth;
  const hitboxHeight = player.ducking
    ? DINO_PHYSICS.duckHitboxHeight
    : DINO_PHYSICS.playerHitboxHeight;
  const style = entityStyle({
    bottom: DINO_BOARD.height - DINO_BOARD.groundY + player.y,
    height: visualHeight,
    width: visualWidth,
    x: DINO_BOARD.playerX,
  });

  if (player.ducking) {
    return (
      <div
        className={runnerClass}
        data-ducking="true"
        data-hitbox-height={hitboxHeight}
        data-hitbox-width={hitboxWidth}
        data-testid="dino-runner"
        data-visual-height={visualHeight}
        data-visual-width={visualWidth}
        style={style}
        aria-hidden="true"
      >
        <DuckRunnerSvg />
      </div>
    );
  }

  return (
    <div
      className={runnerClass}
      data-ducking="false"
      data-hitbox-height={hitboxHeight}
      data-hitbox-width={hitboxWidth}
      data-testid="dino-runner"
      data-visual-height={visualHeight}
      data-visual-width={visualWidth}
      style={style}
      aria-hidden="true"
    >
      <StandingRunnerSvg />
    </div>
  );
}

function StandingRunnerSvg() {
  return (
    <svg
      className={runnerSvgClass}
      data-testid="dino-runner-shape"
      viewBox="0 0 52 64"
      role="img"
      aria-label="Runner"
      preserveAspectRatio="none"
    >
      <rect className={runnerAccentFill} x="7" y="31" width="13" height="6" rx="1" />
      <rect className={runnerBodyFill} x="16" y="26" width="24" height="29" rx="4" />
      <rect className={runnerAccentFill} x="32" y="8" width="17" height="19" rx="3" />
      <rect className={runnerAccentFill} x="37" y="22" width="9" height="10" rx="2" />
      <rect className={runnerEyeFill} x="43" y="13" width="3" height="3" rx="0.5" />
      <rect className={runnerFootFill} x="18" y="53" width="6" height="11" rx="1" />
      <rect className={runnerFootFill} x="33" y="52" width="6" height="12" rx="1" />
      <rect className={runnerFootFill} x="16" y="61" width="11" height="3" rx="1" />
      <rect className={runnerFootFill} x="31" y="61" width="11" height="3" rx="1" />
    </svg>
  );
}

function DuckRunnerSvg() {
  return (
    <svg
      className={runnerSvgClass}
      data-testid="dino-runner-shape"
      viewBox="0 0 66 38"
      role="img"
      aria-label="Runner ducking"
      preserveAspectRatio="none"
    >
      <rect className={runnerAccentFill} x="4" y="18" width="13" height="5" rx="1" />
      <rect className={runnerBodyFill} x="14" y="12" width="35" height="19" rx="4" />
      <rect className={runnerAccentFill} x="43" y="7" width="18" height="17" rx="3" />
      <rect className={runnerAccentFill} x="54" y="19" width="8" height="7" rx="2" />
      <rect className={runnerEyeFill} x="55" y="12" width="3" height="3" rx="0.5" />
      <rect className={runnerFootFill} x="22" y="29" width="8" height="6" rx="1" />
      <rect className={runnerFootFill} x="42" y="29" width="8" height="6" rx="1" />
      <rect className={runnerFootFill} x="20" y="34" width="13" height="3" rx="1" />
      <rect className={runnerFootFill} x="40" y="34" width="13" height="3" rx="1" />
    </svg>
  );
}

function ObstacleView({ obstacle }: { obstacle: DinoObstacle }) {
  const style = entityStyle({
    bottom: DINO_BOARD.height - (obstacle.y + obstacle.height),
    height: obstacle.height,
    width: obstacle.width,
    x: obstacle.x,
  });

  if (obstacle.kind === 'bird') {
    return (
      <div
        className={obstacleBaseClass}
        data-obstacle-kind={obstacle.kind}
        style={style}
        aria-hidden="true"
      >
        <span className={birdWingClass} />
        <span className={birdBodyClass} />
        <span className={birdBeakClass} />
      </div>
    );
  }

  if (obstacle.kind === 'ground_group') {
    return (
      <div
        className={obstacleBaseClass}
        data-obstacle-kind={obstacle.kind}
        style={style}
        aria-hidden="true"
      >
        <span className={joinClasses(cactusBlockClass, 'left-0 h-[72%] w-[26%]')} />
        <span className={joinClasses(cactusBlockClass, 'left-[34%] h-full w-[28%]')} />
        <span className={joinClasses(cactusBlockClass, 'right-0 h-[82%] w-[26%]')} />
      </div>
    );
  }

  if (obstacle.kind === 'ground_large') {
    return (
      <div
        className={obstacleBaseClass}
        data-obstacle-kind={obstacle.kind}
        style={style}
        aria-hidden="true"
      >
        <span className={joinClasses(rockBlockClass, 'left-[10%] h-full w-[72%]')} />
        <span className={joinClasses(rockBlockClass, 'left-0 h-[52%] w-[40%]')} />
      </div>
    );
  }

  return (
    <div
      className={obstacleBaseClass}
      data-obstacle-kind={obstacle.kind}
      style={style}
      aria-hidden="true"
    >
      <span className={joinClasses(cactusBlockClass, 'left-[28%] h-full w-[44%]')} />
      <span className={joinClasses(cactusBlockClass, 'left-0 h-[54%] w-[32%]')} />
    </div>
  );
}

function CloudView({ cloud }: { cloud: DinoCloud }) {
  return (
    <div
      className={cloudClass}
      style={{
        height: yPercent(cloud.height),
        left: xPercent(cloud.x),
        top: yPercent(cloud.y),
        width: xPercent(cloud.width),
      }}
      aria-hidden="true"
    />
  );
}

function GroundView() {
  return (
    <div
      className={groundClass}
      style={{ bottom: yPercent(DINO_BOARD.height - DINO_BOARD.groundY) }}
      data-testid="dino-ground"
      aria-hidden="true"
    />
  );
}

type EntityStyleParams = {
  bottom: number;
  height: number;
  width: number;
  x: number;
};

function entityStyle({
  bottom,
  height,
  width,
  x,
}: EntityStyleParams): CSSProperties {
  return {
    bottom: yPercent(bottom),
    height: yPercent(height),
    left: xPercent(x),
    width: xPercent(width),
  };
}

function xPercent(value: number) {
  return `${(value / DINO_BOARD.width) * 100}%`;
}

function yPercent(value: number) {
  return `${(value / DINO_BOARD.height) * 100}%`;
}

type TouchButtonProps = {
  ariaLabel: string;
  children: ReactNode;
  onAction: () => void;
};

function TouchButton({ ariaLabel, children, onAction }: TouchButtonProps) {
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
      className={touchButtonClass}
      onClick={handleClick}
      onPointerDown={handlePointerDown}
      type="button"
    >
      {children}
    </button>
  );
}

type DuckButtonProps = {
  onDuckEnd: () => void;
  onDuckStart: () => void;
};

function DuckButton({ onDuckEnd, onDuckStart }: DuckButtonProps) {
  function startDucking(event: PointerEvent<HTMLButtonElement>) {
    event.preventDefault();
    onDuckStart();
  }

  function stopDucking(event: PointerEvent<HTMLButtonElement>) {
    event.preventDefault();
    onDuckEnd();
  }

  function preventClick(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
  }

  return (
    <button
      aria-label="Duck"
      className={touchButtonClass}
      onBlur={onDuckEnd}
      onClick={preventClick}
      onPointerCancel={stopDucking}
      onPointerDown={startDucking}
      onPointerLeave={stopDucking}
      onPointerUp={stopDucking}
      type="button"
    >
      Duck
    </button>
  );
}
