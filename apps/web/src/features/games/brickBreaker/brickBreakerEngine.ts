export type BrickBreakerStatus = 'ready' | 'playing' | 'paused' | 'game_over';

export type BrickBreakerPowerUpType =
  | 'larger_paddle'
  | 'smaller_paddle'
  | 'slow_ball'
  | 'extra_life';

export type BrickBreakerTemporaryPowerUp = Exclude<
  BrickBreakerPowerUpType,
  'extra_life'
>;

export type BrickBreakerVariant = 'breakout' | 'dx_ball';

export type BrickBreakerBoardDefinition = {
  name: string;
  pattern: string[];
  top: number;
  marginX: number;
  brickHeight: number;
  gap: number;
};

export type BrickBreakerConfig = {
  variant: BrickBreakerVariant;
  title: string;
  boardNoun: 'Level' | 'Board';
  boardWidth: number;
  boardHeight: number;
  initialLives: number;
  maxLives: number;
  paddleWidth: number;
  paddleHeight: number;
  paddleY: number;
  paddleSpeed: number;
  paddleShrinkEvery: number;
  paddleShrinkAmount: number;
  minPaddleWidth: number;
  maxPaddleWidth: number;
  ballRadius: number;
  ballSpeed: number;
  ballSpeedIncrease: number;
  dropChance: number;
  powerUpWeights: Record<BrickBreakerPowerUpType, number>;
  powerUpDropSpeed: number;
  powerUpWidth: number;
  powerUpHeight: number;
  effectTicks: number;
  scorePerBrick: number;
  boards: BrickBreakerBoardDefinition[];
  colors: {
    background: string;
    backgroundAccent: string;
    grid: string;
    wall: string;
    paddle: string;
    paddleAccent: string;
    ball: string;
    ballGlow: string;
    bricks: string[];
    brickStroke: string;
    powerUpText: string;
    powerUps: Record<BrickBreakerPowerUpType, string>;
  };
};

export type BrickBreakerPaddle = {
  x: number;
  y: number;
  width: number;
  height: number;
  direction: -1 | 0 | 1;
};

export type BrickBreakerBall = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
};

export type BrickBreakerBrick = {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  strength: number;
  maxStrength: number;
  score: number;
  colorIndex: number;
};

export type BrickBreakerPowerUp = {
  id: string;
  type: BrickBreakerPowerUpType;
  x: number;
  y: number;
  width: number;
  height: number;
  vy: number;
};

export type BrickBreakerEffect = {
  type: BrickBreakerTemporaryPowerUp;
  remainingTicks: number;
};

export type BrickBreakerState = {
  variant: BrickBreakerVariant;
  status: BrickBreakerStatus;
  boardWidth: number;
  boardHeight: number;
  score: number;
  lives: number;
  level: number;
  boardIndex: number;
  boardName: string;
  tick: number;
  bricksCleared: number;
  paddle: BrickBreakerPaddle;
  ball: BrickBreakerBall;
  bricks: BrickBreakerBrick[];
  powerUps: BrickBreakerPowerUp[];
  effects: BrickBreakerEffect[];
  lastPowerUpType: BrickBreakerPowerUpType | null;
};

type Rect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

const powerUpTypes: BrickBreakerPowerUpType[] = [
  'larger_paddle',
  'smaller_paddle',
  'slow_ball',
  'extra_life',
];

export function createInitialBrickBreakerState(
  config: BrickBreakerConfig,
): BrickBreakerState {
  return createStateForBoard(config, {
    boardIndex: 0,
    bricksCleared: 0,
    level: 1,
    lives: config.initialLives,
    score: 0,
    status: 'ready',
  });
}

export function tickBrickBreaker(
  state: BrickBreakerState,
  config: BrickBreakerConfig,
  random: () => number = Math.random,
  deltaMs = 20,
): BrickBreakerState {
  if (state.status === 'ready') {
    if (state.paddle.direction === 0) return state;

    return moveBrickBreakerPaddle(
      state,
      state.paddle.direction,
      config,
      deltaMs,
    );
  }

  if (state.status !== 'playing') return state;

  let next: BrickBreakerState = {
    ...state,
    tick: state.tick + 1,
    effects: tickEffects(state.effects, deltaMs),
  };

  next = { ...next, paddle: clampPaddle(next, config) };
  next = moveBrickBreakerPaddle(next, next.paddle.direction, config, deltaMs);
  next = moveBall(next, config, deltaMs);
  next = tickPowerUps(next, config, deltaMs);
  next = handleBrickCollision(next, config, random);
  next = advanceBrickBreakerBoardIfCleared(next, config);
  next = handleLostBall(next, config);

  return next;
}

export function moveBrickBreakerPaddle(
  state: BrickBreakerState,
  direction: -1 | 0 | 1,
  config: BrickBreakerConfig,
  deltaMs = 20,
  speedMultiplier = 1,
): BrickBreakerState {
  if (direction === 0) {
    return {
      ...state,
      paddle: { ...state.paddle, direction },
    };
  }

  const width = paddleWidthForState(state, config);
  const distance = direction * config.paddleSpeed * (deltaMs / 1000);
  const x = clamp(
    state.paddle.x + distance * speedMultiplier,
    0,
    config.boardWidth - width,
  );
  const paddle = { ...state.paddle, x, direction };
  const ball =
    state.status === 'ready'
      ? ballForPaddle(paddle, config, state.level, width)
      : state.ball;

  return { ...state, paddle, ball };
}

export function setBrickBreakerPaddleDirection(
  state: BrickBreakerState,
  direction: -1 | 0 | 1,
): BrickBreakerState {
  return {
    ...state,
    paddle: { ...state.paddle, direction },
  };
}

export function destroyBrickById(
  state: BrickBreakerState,
  config: BrickBreakerConfig,
  brickId: string,
  random: () => number = Math.random,
): BrickBreakerState {
  const brick = state.bricks.find((item) => item.id === brickId);
  if (!brick) return state;

  if (brick.strength > 1) {
    return {
      ...state,
      bricks: state.bricks.map((item) =>
        item.id === brickId ? { ...item, strength: item.strength - 1 } : item,
      ),
    };
  }

  const withoutBrick = state.bricks.filter((item) => item.id !== brickId);
  const next: BrickBreakerState = {
    ...state,
    bricks: withoutBrick,
    bricksCleared: state.bricksCleared + 1,
    score: state.score + brick.score,
  };

  return maybeDropPowerUp(next, config, brick, random);
}

export function applyBrickBreakerPowerUp(
  state: BrickBreakerState,
  config: BrickBreakerConfig,
  type: BrickBreakerPowerUpType,
): BrickBreakerState {
  if (type === 'extra_life') {
    return {
      ...state,
      lastPowerUpType: type,
      lives: Math.min(state.lives + 1, config.maxLives),
    };
  }

  const effects = [
    ...state.effects.filter((effect) => effect.type !== type),
    { type, remainingTicks: config.effectTicks },
  ];
  const next = { ...state, effects, lastPowerUpType: type };

  return {
    ...next,
    paddle: clampPaddle(next, config),
  };
}

export function advanceBrickBreakerBoardIfCleared(
  state: BrickBreakerState,
  config: BrickBreakerConfig,
): BrickBreakerState {
  if (state.bricks.length > 0 || state.status === 'game_over') return state;

  return createStateForBoard(config, {
    boardIndex: (state.boardIndex + 1) % config.boards.length,
    bricksCleared: state.bricksCleared,
    level: state.level + 1,
    lives: state.lives,
    score: state.score,
    status: state.status,
  });
}

export function paddleWidthForState(
  state: BrickBreakerState,
  config: BrickBreakerConfig,
): number {
  const baseWidth = basePaddleWidthForLevel(config, state.level);
  const hasLarge = state.effects.some((effect) => effect.type === 'larger_paddle');
  const hasSmall = state.effects.some((effect) => effect.type === 'smaller_paddle');
  const largeScale = hasLarge ? 1.35 : 1;
  const smallScale = hasSmall ? 0.72 : 1;

  return clamp(
    Math.round(baseWidth * largeScale * smallScale),
    config.minPaddleWidth,
    config.maxPaddleWidth,
  );
}

export function ballSpeedScaleForState(state: BrickBreakerState): number {
  return state.effects.some((effect) => effect.type === 'slow_ball') ? 0.68 : 1;
}

export function basePaddleWidthForLevel(
  config: BrickBreakerConfig,
  level: number,
): number {
  const shrinkSteps = Math.floor((level - 1) / config.paddleShrinkEvery);

  return clamp(
    config.paddleWidth - shrinkSteps * config.paddleShrinkAmount,
    config.minPaddleWidth,
    config.maxPaddleWidth,
  );
}

export function ballSpeedForLevel(
  config: BrickBreakerConfig,
  level: number,
): number {
  return config.ballSpeed + (level - 1) * config.ballSpeedIncrease;
}

function createStateForBoard(
  config: BrickBreakerConfig,
  options: Pick<
    BrickBreakerState,
    'boardIndex' | 'bricksCleared' | 'level' | 'lives' | 'score' | 'status'
  >,
): BrickBreakerState {
  const paddle = createPaddle(config, options.level);
  const board = config.boards[options.boardIndex];

  return {
    variant: config.variant,
    status: options.status,
    boardWidth: config.boardWidth,
    boardHeight: config.boardHeight,
    score: options.score,
    lives: options.lives,
    level: options.level,
    boardIndex: options.boardIndex,
    boardName: board.name,
    tick: 0,
    bricksCleared: options.bricksCleared,
    paddle,
    ball: ballForPaddle(paddle, config, options.level),
    bricks: createBricks(config, options.boardIndex),
    powerUps: [],
    effects: [],
    lastPowerUpType: null,
  };
}

function createPaddle(
  config: BrickBreakerConfig,
  level: number,
): BrickBreakerPaddle {
  const width = basePaddleWidthForLevel(config, level);

  return {
    x: (config.boardWidth - width) / 2,
    y: config.paddleY,
    width,
    height: config.paddleHeight,
    direction: 0,
  };
}

function ballForPaddle(
  paddle: BrickBreakerPaddle,
  config: BrickBreakerConfig,
  level: number,
  paddleWidth = paddle.width,
): BrickBreakerBall {
  const speed = ballSpeedForLevel(config, level);

  return {
    x: paddle.x + paddleWidth / 2,
    y: paddle.y - config.ballRadius - 2,
    vx: speed * 0.45,
    vy: -speed,
    radius: config.ballRadius,
  };
}

function createBricks(
  config: BrickBreakerConfig,
  boardIndex: number,
): BrickBreakerBrick[] {
  const board = config.boards[boardIndex];
  const columns = Math.max(...board.pattern.map((row) => row.length));
  const brickWidth =
    (config.boardWidth - board.marginX * 2 - board.gap * (columns - 1)) /
    columns;

  return board.pattern.flatMap((row, y) =>
    Array.from(row).flatMap((cell, x) => {
      if (cell === '.') return [];

      const strength = Number.parseInt(cell, 10);
      if (!Number.isFinite(strength) || strength <= 0) return [];

      return [
        {
          id: `${boardIndex}-${x}-${y}`,
          x: board.marginX + x * (brickWidth + board.gap),
          y: board.top + y * (board.brickHeight + board.gap),
          width: brickWidth,
          height: board.brickHeight,
          strength,
          maxStrength: strength,
          score: config.scorePerBrick * strength,
          colorIndex: (strength + x + y) % config.colors.bricks.length,
        },
      ];
    }),
  );
}

function tickEffects(
  effects: BrickBreakerEffect[],
  deltaMs: number,
): BrickBreakerEffect[] {
  const frameScale = deltaMs / 20;

  return effects
    .map((effect) => ({
      ...effect,
      remainingTicks: effect.remainingTicks - frameScale,
    }))
    .filter((effect) => effect.remainingTicks > 0);
}

function moveBall(
  state: BrickBreakerState,
  config: BrickBreakerConfig,
  deltaMs: number,
): BrickBreakerState {
  const speedScale = ballSpeedScaleForState(state);
  const frameScale = deltaMs / 20;
  const ball = {
    ...state.ball,
    x: state.ball.x + state.ball.vx * speedScale * frameScale,
    y: state.ball.y + state.ball.vy * speedScale * frameScale,
  };

  if (ball.x - ball.radius < 0) {
    ball.x = ball.radius;
    ball.vx = Math.abs(ball.vx);
  }

  if (ball.x + ball.radius > config.boardWidth) {
    ball.x = config.boardWidth - ball.radius;
    ball.vx = -Math.abs(ball.vx);
  }

  if (ball.y - ball.radius < 0) {
    ball.y = ball.radius;
    ball.vy = Math.abs(ball.vy);
  }

  return bounceOffPaddle({ ...state, ball }, config);
}

function bounceOffPaddle(
  state: BrickBreakerState,
  config: BrickBreakerConfig,
): BrickBreakerState {
  const ball = { ...state.ball };
  if (ball.vy <= 0) return state;

  const paddleWidth = paddleWidthForState(state, config);
  const paddleRect = {
    ...state.paddle,
    width: paddleWidth,
  };

  if (!circleIntersectsRect(ball, paddleRect)) return state;

  const hitPosition =
    (ball.x - (state.paddle.x + paddleWidth / 2)) / (paddleWidth / 2);
  const speed = ballSpeedForLevel(config, state.level);
  const nextVx = clamp(hitPosition, -0.9, 0.9) * speed;

  ball.y = state.paddle.y - ball.radius - 0.5;
  ball.vx = nextVx;
  ball.vy = -Math.sqrt(Math.max(speed * speed - nextVx * nextVx, 1));

  return { ...state, ball };
}

function handleBrickCollision(
  state: BrickBreakerState,
  config: BrickBreakerConfig,
  random: () => number,
): BrickBreakerState {
  const brick = state.bricks.find((item) =>
    circleIntersectsRect(state.ball, item),
  );
  if (!brick) return state;

  const ball = bounceBallFromBrick(state.ball, brick);
  const next = destroyBrickById({ ...state, ball }, config, brick.id, random);

  return next;
}

function bounceBallFromBrick(
  ball: BrickBreakerBall,
  brick: BrickBreakerBrick,
): BrickBreakerBall {
  const overlapLeft = ball.x + ball.radius - brick.x;
  const overlapRight = brick.x + brick.width - (ball.x - ball.radius);
  const overlapTop = ball.y + ball.radius - brick.y;
  const overlapBottom = brick.y + brick.height - (ball.y - ball.radius);
  const minOverlap = Math.min(
    overlapLeft,
    overlapRight,
    overlapTop,
    overlapBottom,
  );
  const next = { ...ball };

  if (minOverlap === overlapLeft || minOverlap === overlapRight) {
    next.vx = -next.vx;
  } else {
    next.vy = -next.vy;
  }

  return next;
}

function tickPowerUps(
  state: BrickBreakerState,
  config: BrickBreakerConfig,
  deltaMs: number,
): BrickBreakerState {
  const paddleRect = {
    ...state.paddle,
    width: paddleWidthForState(state, config),
  };
  const frameScale = deltaMs / 20;

  return state.powerUps.reduce<BrickBreakerState>(
    (next, powerUp) => {
      const moved = { ...powerUp, y: powerUp.y + powerUp.vy * frameScale };

      if (rectsIntersect(moved, paddleRect)) {
        return applyBrickBreakerPowerUp(next, config, moved.type);
      }

      if (moved.y > config.boardHeight) return next;

      return {
        ...next,
        powerUps: [...next.powerUps, moved],
      };
    },
    { ...state, powerUps: [] },
  );
}

function handleLostBall(
  state: BrickBreakerState,
  config: BrickBreakerConfig,
): BrickBreakerState {
  if (state.ball.y - state.ball.radius <= config.boardHeight) return state;

  if (state.lives <= 1) {
    return {
      ...state,
      lives: 0,
      status: 'game_over',
      effects: [],
      powerUps: [],
      paddle: { ...state.paddle, direction: 0 },
    };
  }

  const paddle = createPaddle(config, state.level);

  return {
    ...state,
    lives: state.lives - 1,
    effects: [],
    powerUps: [],
    paddle,
    ball: ballForPaddle(paddle, config, state.level),
  };
}

function maybeDropPowerUp(
  state: BrickBreakerState,
  config: BrickBreakerConfig,
  brick: BrickBreakerBrick,
  random: () => number,
): BrickBreakerState {
  if (random() >= config.dropChance) return state;

  const type = randomPowerUpType(state, config, random);
  if (!type) return state;

  const powerUp: BrickBreakerPowerUp = {
    id: `power-${state.tick}-${brick.id}-${state.powerUps.length}`,
    type,
    x: brick.x + brick.width / 2 - config.powerUpWidth / 2,
    y: brick.y + brick.height,
    width: config.powerUpWidth,
    height: config.powerUpHeight,
    vy: config.powerUpDropSpeed,
  };

  return {
    ...state,
    lastPowerUpType: type,
    powerUps: [...state.powerUps, powerUp],
  };
}

function randomPowerUpType(
  state: BrickBreakerState,
  config: BrickBreakerConfig,
  random: () => number,
): BrickBreakerPowerUpType | null {
  const weightedTypes = powerUpTypes.flatMap((type) => {
    if (type === 'extra_life' && state.lives >= config.maxLives) return [];

    const weight = config.powerUpWeights[type] ?? 0;
    return weight > 0 ? [{ type, weight }] : [];
  });
  const totalWeight = weightedTypes.reduce((sum, item) => sum + item.weight, 0);
  if (totalWeight <= 0) return null;

  let roll = random() * totalWeight;
  for (const item of weightedTypes) {
    roll -= item.weight;
    if (roll <= 0) return item.type;
  }

  return weightedTypes.at(-1)?.type ?? null;
}

function clampPaddle(
  state: BrickBreakerState,
  config: BrickBreakerConfig,
): BrickBreakerPaddle {
  const width = paddleWidthForState(state, config);

  return {
    ...state.paddle,
    x: clamp(state.paddle.x, 0, config.boardWidth - width),
  };
}

function circleIntersectsRect(ball: BrickBreakerBall, rect: Rect): boolean {
  const closestX = clamp(ball.x, rect.x, rect.x + rect.width);
  const closestY = clamp(ball.y, rect.y, rect.y + rect.height);
  const dx = ball.x - closestX;
  const dy = ball.y - closestY;

  return dx * dx + dy * dy <= ball.radius * ball.radius;
}

function rectsIntersect(first: Rect, second: Rect): boolean {
  return (
    first.x < second.x + second.width &&
    first.x + first.width > second.x &&
    first.y < second.y + second.height &&
    first.y + first.height > second.y
  );
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
