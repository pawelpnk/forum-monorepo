import { describe, expect, it, vi } from 'vitest';
import {
  DINO_BOARD,
  advanceDinoState,
  createDinoObstacle,
  createInitialDinoState,
  getDisplayScore,
  getPlayerHitbox,
  jumpDino,
  setDinoDucking,
  speedForScore,
  themeForScore,
} from './dinoRunnerEngine';

describe('dinoRunnerEngine', () => {
  it('increases score and speed while running', () => {
    const state = {
      ...createInitialDinoState(),
      nextObstacleIn: 10_000,
      status: 'running' as const,
    };

    const nextState = advanceDinoState(state, 1000);

    expect(getDisplayScore(nextState)).toBeGreaterThan(0);
    expect(nextState.speed).toBeGreaterThan(state.speed);
  });

  it('jumps from the ground and blocks double jumps', () => {
    const state = {
      ...createInitialDinoState(),
      status: 'running' as const,
    };

    const jumping = jumpDino(state);
    const doubleJumpAttempt = jumpDino(jumping);

    expect(jumping.player.velocityY).toBeGreaterThan(0);
    expect(jumping.player.ducking).toBe(false);
    expect(doubleJumpAttempt.player.velocityY).toBe(jumping.player.velocityY);
  });

  it('uses a smaller hitbox while ducking on the ground', () => {
    const state = {
      ...createInitialDinoState(),
      status: 'running' as const,
    };

    const ducking = setDinoDucking(state, true);

    expect(ducking.player.ducking).toBe(true);
    expect(getPlayerHitbox(ducking.player).height).toBeLessThan(
      getPlayerHitbox(state.player).height,
    );
  });

  it('does not duck while airborne', () => {
    const jumping = jumpDino({
      ...createInitialDinoState(),
      status: 'running' as const,
    });

    const duckAttempt = setDinoDucking(jumping, true);

    expect(duckAttempt.player.ducking).toBe(false);
  });

  it('triggers game over on ground obstacle collision', () => {
    const state = {
      ...createInitialDinoState(),
      nextObstacleIn: 10_000,
      obstacles: [createDinoObstacle(99, 'ground_small', DINO_BOARD.playerX)],
      status: 'running' as const,
    };

    const nextState = advanceDinoState(state, 16);

    expect(nextState.status).toBe('game_over');
  });

  it('triggers game over on flying obstacle collision', () => {
    const state = {
      ...createInitialDinoState(),
      nextObstacleIn: 10_000,
      obstacles: [createDinoObstacle(99, 'bird', DINO_BOARD.playerX, 'mid')],
      status: 'running' as const,
    };

    const nextState = advanceDinoState(state, 16);

    expect(nextState.status).toBe('game_over');
  });

  it('lets ducking avoid a mid-height flying obstacle', () => {
    const ducking = setDinoDucking(
      {
        ...createInitialDinoState(),
        status: 'running' as const,
      },
      true,
    );
    const state = {
      ...ducking,
      nextObstacleIn: 10_000,
      obstacles: [createDinoObstacle(99, 'bird', DINO_BOARD.playerX, 'mid')],
    };

    const nextState = advanceDinoState(state, 16);

    expect(nextState.status).toBe('running');
  });

  it('spawns flying obstacles only after the score threshold', () => {
    const random = vi.fn(() => 0);
    const earlyState = advanceDinoState(
      {
        ...createInitialDinoState(),
        nextObstacleIn: 0,
        status: 'running' as const,
      },
      16,
      random,
    );
    const lateState = advanceDinoState(
      {
        ...createInitialDinoState(),
        nextObstacleIn: 0,
        score: 220,
        speed: speedForScore(220),
        status: 'running' as const,
      },
      16,
      random,
    );

    expect(earlyState.obstacles[0]?.kind).not.toBe('bird');
    expect(lateState.obstacles[0]?.kind).toBe('bird');
  });

  it('changes theme after the night threshold', () => {
    expect(themeForScore(200)).toBe('day');
    expect(themeForScore(750)).toBe('night');
  });
});
