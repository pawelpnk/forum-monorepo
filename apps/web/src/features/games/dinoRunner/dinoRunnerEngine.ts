export type DinoGameStatus = 'ready' | 'running' | 'paused' | 'game_over';

export type DinoTheme = 'day' | 'night';

export type DinoThemeMode = 'mixed' | DinoTheme;

export type DinoObstacleKind =
  | 'ground_small'
  | 'ground_large'
  | 'ground_group'
  | 'bird';

export type DinoBirdHeight = 'low' | 'mid' | 'high';

export type DinoPlayer = {
  ducking: boolean;
  velocityY: number;
  y: number;
};

export type DinoObstacle = {
  birdHeight?: DinoBirdHeight;
  height: number;
  id: number;
  kind: DinoObstacleKind;
  width: number;
  x: number;
  y: number;
};

export type DinoCloud = {
  height: number;
  id: number;
  speedFactor: number;
  width: number;
  x: number;
  y: number;
};

export type DinoRunnerState = {
  clouds: DinoCloud[];
  distance: number;
  groundOffset: number;
  milestoneFlashMs: number;
  nextId: number;
  nextObstacleIn: number;
  obstacles: DinoObstacle[];
  player: DinoPlayer;
  score: number;
  speed: number;
  status: DinoGameStatus;
  theme: DinoTheme;
};

export type DinoRect = {
  height: number;
  width: number;
  x: number;
  y: number;
};

export const DINO_BOARD = {
  groundY: 248,
  height: 320,
  playerX: 92,
  width: 960,
} as const;

export const DINO_PHYSICS = {
  baseSpeed: 360,
  duckHitboxHeight: 34,
  duckHitboxWidth: 50,
  gravity: 2200,
  jumpSpeed: 760,
  maxSpeed: 780,
  playerHitboxHeight: 58,
  playerHitboxWidth: 34,
  scoreRate: 18,
  speedScoreFactor: 0.34,
} as const;

const initialClouds: DinoCloud[] = [
  { id: 1, x: 160, y: 54, width: 92, height: 28, speedFactor: 0.12 },
  { id: 2, x: 470, y: 84, width: 126, height: 34, speedFactor: 0.08 },
  { id: 3, x: 760, y: 42, width: 104, height: 30, speedFactor: 0.1 },
];

export function createInitialDinoState(): DinoRunnerState {
  return {
    clouds: initialClouds.map((cloud) => ({ ...cloud })),
    distance: 0,
    groundOffset: 0,
    milestoneFlashMs: 0,
    nextId: 4,
    nextObstacleIn: 420,
    obstacles: [],
    player: {
      ducking: false,
      velocityY: 0,
      y: 0,
    },
    score: 0,
    speed: DINO_PHYSICS.baseSpeed,
    status: 'ready',
    theme: 'day',
  };
}

export function startDinoRun(state: DinoRunnerState): DinoRunnerState {
  if (state.status === 'game_over') {
    return { ...createInitialDinoState(), status: 'running' };
  }

  return { ...state, status: 'running' };
}

export function pauseDinoRun(state: DinoRunnerState): DinoRunnerState {
  if (state.status !== 'running') return state;

  return { ...state, status: 'paused' };
}

export function endDinoRun(state: DinoRunnerState): DinoRunnerState {
  if (state.status === 'game_over') return state;

  return {
    ...state,
    player: { ...state.player, ducking: false },
    status: 'game_over',
  };
}

export function jumpDino(state: DinoRunnerState): DinoRunnerState {
  if (state.status !== 'running' || !isPlayerGrounded(state.player)) {
    return state;
  }

  return {
    ...state,
    player: {
      ducking: false,
      velocityY: DINO_PHYSICS.jumpSpeed,
      y: state.player.y,
    },
  };
}

export function setDinoDucking(
  state: DinoRunnerState,
  ducking: boolean,
): DinoRunnerState {
  if (state.status !== 'running') {
    return { ...state, player: { ...state.player, ducking: false } };
  }

  if (!ducking) {
    return { ...state, player: { ...state.player, ducking: false } };
  }

  if (!isPlayerGrounded(state.player)) return state;

  return { ...state, player: { ...state.player, ducking: true } };
}

export function advanceDinoState(
  state: DinoRunnerState,
  deltaMs: number,
  random: () => number = Math.random,
): DinoRunnerState {
  if (state.status !== 'running') return state;

  const dt = Math.min(Math.max(deltaMs, 0) / 1000, 0.05);
  const previousScore = state.score;
  const nextScore =
    state.score +
    dt * DINO_PHYSICS.scoreRate * (1 + state.speed / DINO_PHYSICS.maxSpeed);
  const speed = speedForScore(nextScore);
  const distanceDelta = speed * dt;
  const player = advancePlayer(state.player, dt);
  const movedObstacles = state.obstacles
    .map((obstacle) => ({
      ...obstacle,
      x: obstacle.x - distanceDelta,
    }))
    .filter((obstacle) => obstacle.x + obstacle.width > -40);
  const spawnResult = maybeSpawnObstacle({
    nextId: state.nextId,
    nextObstacleIn: state.nextObstacleIn - distanceDelta,
    obstacles: movedObstacles,
    random,
    score: nextScore,
    speed,
  });
  const clouds = advanceClouds(state.clouds, speed, dt, random);
  const milestoneFlashMs = nextMilestoneFlashMs(
    previousScore,
    nextScore,
    state.milestoneFlashMs,
    deltaMs,
  );
  const nextState: DinoRunnerState = {
    ...state,
    clouds,
    distance: state.distance + distanceDelta,
    groundOffset: (state.groundOffset + distanceDelta) % 96,
    milestoneFlashMs,
    nextId: spawnResult.nextId,
    nextObstacleIn: spawnResult.nextObstacleIn,
    obstacles: spawnResult.obstacles,
    player,
    score: nextScore,
    speed,
    theme: themeForScore(nextScore),
  };

  if (
    nextState.obstacles.some((obstacle) =>
      rectsIntersect(getPlayerHitbox(nextState.player), getObstacleHitbox(obstacle)),
    )
  ) {
    return endDinoRun(nextState);
  }

  return nextState;
}

export function getDisplayScore(state: DinoRunnerState): number {
  return Math.floor(state.score);
}

export function speedForScore(score: number): number {
  return Math.min(
    DINO_PHYSICS.maxSpeed,
    DINO_PHYSICS.baseSpeed + score * DINO_PHYSICS.speedScoreFactor,
  );
}

export function themeForScore(score: number): DinoTheme {
  return Math.floor(score / 700) % 2 === 0 ? 'day' : 'night';
}

export function effectiveDinoThemeForMode(
  themeMode: DinoThemeMode,
  automaticTheme: DinoTheme,
): DinoTheme {
  return themeMode === 'mixed' ? automaticTheme : themeMode;
}

export function createDinoObstacle(
  id: number,
  kind: DinoObstacleKind,
  x = DINO_BOARD.width + 28,
  birdHeight: DinoBirdHeight = 'mid',
): DinoObstacle {
  if (kind === 'bird') {
    const height = 30;
    const yByHeight: Record<DinoBirdHeight, number> = {
      high: DINO_BOARD.groundY - 112,
      low: DINO_BOARD.groundY - 38,
      mid: DINO_BOARD.groundY - 70,
    };

    return {
      birdHeight,
      height,
      id,
      kind,
      width: 58,
      x,
      y: yByHeight[birdHeight],
    };
  }

  const metrics: Record<
    Exclude<DinoObstacleKind, 'bird'>,
    { height: number; width: number }
  > = {
    ground_group: { height: 42, width: 74 },
    ground_large: { height: 52, width: 40 },
    ground_small: { height: 34, width: 28 },
  };
  const metric = metrics[kind];

  return {
    height: metric.height,
    id,
    kind,
    width: metric.width,
    x,
    y: DINO_BOARD.groundY - metric.height,
  };
}

export function getPlayerHitbox(player: DinoPlayer): DinoRect {
  const ducking = player.ducking && isPlayerGrounded(player);
  const width = ducking
    ? DINO_PHYSICS.duckHitboxWidth
    : DINO_PHYSICS.playerHitboxWidth;
  const height = ducking
    ? DINO_PHYSICS.duckHitboxHeight
    : DINO_PHYSICS.playerHitboxHeight;
  const bottom = DINO_BOARD.groundY - player.y;

  return {
    height,
    width,
    x: DINO_BOARD.playerX + (ducking ? 4 : 11),
    y: bottom - height,
  };
}

export function getObstacleHitbox(obstacle: DinoObstacle): DinoRect {
  return {
    height: obstacle.height,
    width: obstacle.width,
    x: obstacle.x,
    y: obstacle.y,
  };
}

export function rectsIntersect(first: DinoRect, second: DinoRect): boolean {
  return (
    first.x < second.x + second.width &&
    first.x + first.width > second.x &&
    first.y < second.y + second.height &&
    first.y + first.height > second.y
  );
}

function isPlayerGrounded(player: DinoPlayer): boolean {
  return player.y <= 0 && player.velocityY === 0;
}

function advancePlayer(player: DinoPlayer, dt: number): DinoPlayer {
  if (isPlayerGrounded(player)) return player;

  const velocityY = player.velocityY - DINO_PHYSICS.gravity * dt;
  const y = player.y + velocityY * dt;

  if (y <= 0) {
    return {
      ducking: false,
      velocityY: 0,
      y: 0,
    };
  }

  return {
    ducking: false,
    velocityY,
    y,
  };
}

function maybeSpawnObstacle({
  nextId,
  nextObstacleIn,
  obstacles,
  random,
  score,
  speed,
}: {
  nextId: number;
  nextObstacleIn: number;
  obstacles: DinoObstacle[];
  random: () => number;
  score: number;
  speed: number;
}) {
  if (nextObstacleIn > 0) {
    return { nextId, nextObstacleIn, obstacles };
  }

  const obstacle = createRandomObstacle(nextId, score, random);

  return {
    nextId: nextId + 1,
    nextObstacleIn: obstacleSpacing(score, speed, random),
    obstacles: [...obstacles, obstacle],
  };
}

function createRandomObstacle(
  id: number,
  score: number,
  random: () => number,
): DinoObstacle {
  const canSpawnBird = score >= 180;
  const roll = random();

  if (canSpawnBird && roll < 0.34) {
    const heightRoll = random();
    const birdHeight: DinoBirdHeight =
      heightRoll < 0.34 ? 'low' : heightRoll < 0.68 ? 'mid' : 'high';

    return createDinoObstacle(id, 'bird', DINO_BOARD.width + 30, birdHeight);
  }

  if (roll < 0.34) {
    return createDinoObstacle(id, 'ground_small');
  }

  if (roll < 0.68) {
    return createDinoObstacle(id, 'ground_large');
  }

  return createDinoObstacle(id, 'ground_group');
}

function obstacleSpacing(
  score: number,
  speed: number,
  random: () => number,
): number {
  const fairMinimum = Math.max(260, speed * 0.72);
  const scoreTightening = Math.min(120, score * 0.05);
  const randomRange = Math.max(170, 300 - scoreTightening);

  return fairMinimum + random() * randomRange;
}

function advanceClouds(
  clouds: DinoCloud[],
  speed: number,
  dt: number,
  random: () => number,
): DinoCloud[] {
  return clouds.map((cloud) => {
    const x = cloud.x - speed * cloud.speedFactor * dt;

    if (x + cloud.width >= -20) {
      return { ...cloud, x };
    }

    return {
      ...cloud,
      x: DINO_BOARD.width + 40 + random() * 220,
      y: 34 + random() * 74,
    };
  });
}

function nextMilestoneFlashMs(
  previousScore: number,
  nextScore: number,
  currentFlashMs: number,
  deltaMs: number,
): number {
  const decayedFlashMs = Math.max(0, currentFlashMs - deltaMs);
  const previousMilestone = Math.floor(previousScore / 100);
  const nextMilestone = Math.floor(nextScore / 100);

  if (nextMilestone > 0 && nextMilestone > previousMilestone) {
    return 520;
  }

  return decayedFlashMs;
}
