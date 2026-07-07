import { describe, expect, it } from 'vitest';
import { breakoutConfig, dxBallConfig } from './brickBreakerConfigs';

describe('brickBreakerConfigs', () => {
  it('uses separate larger layout pools for Breakout and DX-Ball', () => {
    const breakoutPatterns = breakoutConfig.boards.map((board) =>
      board.pattern.join('/'),
    );
    const dxBallPatterns = dxBallConfig.boards.map((board) =>
      board.pattern.join('/'),
    );

    expect(breakoutConfig.boards.length).toBeGreaterThanOrEqual(8);
    expect(dxBallConfig.boards.length).toBeGreaterThanOrEqual(8);
    expect(dxBallPatterns).not.toEqual(breakoutPatterns);
  });

  it('makes DX-Ball more arcade-heavy than Breakout', () => {
    expect(dxBallConfig.dropChance).toBeGreaterThan(breakoutConfig.dropChance);
    expect(durableBrickCount(dxBallConfig.boards)).toBeGreaterThan(
      durableBrickCount(breakoutConfig.boards),
    );
    expect(dxBallConfig.ballSpeedIncrease).toBeGreaterThan(
      breakoutConfig.ballSpeedIncrease,
    );
  });
});

function durableBrickCount(
  boards: Array<{
    pattern: string[];
  }>,
) {
  return boards.reduce(
    (count, board) =>
      count +
      board.pattern.join('').split('').filter((cell) => Number(cell) > 1)
        .length,
    0,
  );
}
