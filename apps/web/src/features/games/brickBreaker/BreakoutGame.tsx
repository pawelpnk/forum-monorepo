import { BrickBreakerGame } from './BrickBreakerGame';
import { breakoutConfig } from './brickBreakerConfigs';
import type { BrickBreakerState } from './brickBreakerEngine';

type Props = {
  initialState?: BrickBreakerState;
  onGameOver: (score: number, metadata: Record<string, unknown>) => void;
  onGameReset?: () => void;
  onScoreChange: (score: number) => void;
};

export function BreakoutGame({
  initialState,
  onGameOver,
  onGameReset,
  onScoreChange,
}: Props) {
  return (
    <BrickBreakerGame
      config={breakoutConfig}
      initialState={initialState}
      onGameOver={onGameOver}
      onGameReset={onGameReset}
      onScoreChange={onScoreChange}
    />
  );
}
