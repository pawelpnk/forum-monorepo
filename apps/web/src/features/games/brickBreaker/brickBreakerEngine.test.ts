import { describe, expect, it, vi } from 'vitest';
import { breakoutConfig } from './brickBreakerConfigs';
import {
  advanceBrickBreakerBoardIfCleared,
  applyBrickBreakerPowerUp,
  ballSpeedForLevel,
  basePaddleWidthForLevel,
  createInitialBrickBreakerState,
  destroyBrickById,
  moveBrickBreakerPaddle,
  paddleWidthForState,
  tickBrickBreaker,
} from './brickBreakerEngine';
import type { BrickBreakerPowerUp } from './brickBreakerEngine';

describe('brickBreakerEngine', () => {
  it('drops a power-up when a destroyed brick rolls under the drop chance', () => {
    const state = createInitialBrickBreakerState(breakoutConfig);
    const brick = state.bricks[0];
    const random = vi.fn().mockReturnValueOnce(0).mockReturnValueOnce(0.99);

    const next = destroyBrickById(state, breakoutConfig, brick.id, random);

    expect(next.bricks).toHaveLength(state.bricks.length - 1);
    expect(next.score).toBe(brick.score);
    expect(next.powerUps).toHaveLength(1);
    expect(next.powerUps[0].type).toBe('extra_life');
  });

  it('applies temporary paddle power-ups', () => {
    const state = createInitialBrickBreakerState(breakoutConfig);
    const large = applyBrickBreakerPowerUp(
      state,
      breakoutConfig,
      'larger_paddle',
    );
    const small = applyBrickBreakerPowerUp(
      state,
      breakoutConfig,
      'smaller_paddle',
    );

    expect(paddleWidthForState(large, breakoutConfig)).toBeGreaterThan(
      paddleWidthForState(state, breakoutConfig),
    );
    expect(paddleWidthForState(small, breakoutConfig)).toBeLessThan(
      paddleWidthForState(state, breakoutConfig),
    );
  });

  it('adds a life when an extra life power-up is caught', () => {
    const state = createInitialBrickBreakerState(breakoutConfig);
    const powerUp: BrickBreakerPowerUp = {
      id: 'life',
      type: 'extra_life',
      x: state.paddle.x + 10,
      y: state.paddle.y,
      width: breakoutConfig.powerUpWidth,
      height: breakoutConfig.powerUpHeight,
      vy: 0,
    };

    const next = tickBrickBreaker(
      {
        ...state,
        status: 'playing',
        ball: { ...state.ball, x: 12, y: 220, vx: 0, vy: -1 },
        powerUps: [powerUp],
      },
      breakoutConfig,
    );

    expect(next.lives).toBe(state.lives + 1);
    expect(next.powerUps).toHaveLength(0);
  });

  it('does not increase lives beyond the max lives cap', () => {
    const state = createInitialBrickBreakerState(breakoutConfig);
    const next = applyBrickBreakerPowerUp(
      {
        ...state,
        lives: breakoutConfig.maxLives,
      },
      breakoutConfig,
      'extra_life',
    );

    expect(next.lives).toBe(breakoutConfig.maxLives);
  });

  it('does not drop extra life when lives are already capped', () => {
    const state = {
      ...createInitialBrickBreakerState(breakoutConfig),
      lives: breakoutConfig.maxLives,
    };
    const brick = state.bricks[0];
    const random = vi.fn().mockReturnValueOnce(0).mockReturnValueOnce(0.99);

    const next = destroyBrickById(state, breakoutConfig, brick.id, random);

    expect(next.powerUps).toHaveLength(1);
    expect(next.powerUps[0].type).not.toBe('extra_life');
  });

  it('advances to the next level when all bricks are cleared', () => {
    const state = createInitialBrickBreakerState(breakoutConfig);

    const next = advanceBrickBreakerBoardIfCleared(
      {
        ...state,
        status: 'playing',
        bricks: [],
      },
      breakoutConfig,
    );

    expect(next.level).toBe(2);
    expect(next.boardIndex).toBe(1);
    expect(next.bricks.length).toBeGreaterThan(0);
    expect(next.status).toBe('playing');
  });

  it('increases difficulty between early and later Breakout levels', () => {
    expect(ballSpeedForLevel(breakoutConfig, 10)).toBeGreaterThan(
      ballSpeedForLevel(breakoutConfig, 1),
    );
    expect(basePaddleWidthForLevel(breakoutConfig, 10)).toBeLessThan(
      basePaddleWidthForLevel(breakoutConfig, 1),
    );
  });

  it('moves the paddle with delta time and clamps it inside the board', () => {
    const state = {
      ...createInitialBrickBreakerState(breakoutConfig),
      paddle: {
        ...createInitialBrickBreakerState(breakoutConfig).paddle,
        x: 100,
      },
    };

    const oneHalfSecondMove = moveBrickBreakerPaddle(
      state,
      1,
      breakoutConfig,
      500,
    );
    const twoQuarterSecondMoves = moveBrickBreakerPaddle(
      moveBrickBreakerPaddle(state, 1, breakoutConfig, 250),
      1,
      breakoutConfig,
      250,
    );
    const clamped = moveBrickBreakerPaddle(
      {
        ...state,
        paddle: { ...state.paddle, x: 0 },
      },
      -1,
      breakoutConfig,
      1000,
    );

    expect(twoQuarterSecondMoves.paddle.x).toBeCloseTo(
      oneHalfSecondMove.paddle.x,
    );
    expect(clamped.paddle.x).toBe(0);
  });
});
