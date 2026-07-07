import { BrickBreakerGame } from './BrickBreakerGame';
import { dxBallConfig } from './brickBreakerConfigs';
import type { BrickBreakerState } from './brickBreakerEngine';

type Props = {
  initialState?: BrickBreakerState;
  onGameOver: (score: number, metadata: Record<string, unknown>) => void;
  onGameReset?: () => void;
  onScoreChange: (score: number) => void;
};

export function DxBallGame({
  initialState,
  onGameOver,
  onGameReset,
  onScoreChange,
}: Props) {
  return (
    <BrickBreakerGame
      config={dxBallConfig}
      initialState={initialState}
      onGameOver={onGameOver}
      onGameReset={onGameReset}
      onScoreChange={onScoreChange}
    />
  );
}
