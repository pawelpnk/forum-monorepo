import { useCallback, useState, type ComponentType } from 'react';
import type { GameKey, SubmitGameScoreRequest } from '@forum/shared';
import { useGameLeaderboard } from '../../hooks/queries/games/useGameLeaderboard';
import { useSubmitGameScore } from '../../hooks/queries/games/useSubmitGameScore';
import { useAuthAccess } from '../../ui/auth/useAuthAccess';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { GameLeaderboard } from './GameLeaderboard';
import { GameOverPanel } from './GameOverPanel';
import { GameScorePanel } from './GameScorePanel';
import {
  pageClass,
  headerClass,
  titleClass,
  subtitleClass,
  layoutClass,
  gameColumnClass,
  desktopScorePanelClass,
  mobileScorePanelClass,
} from '../../styles/games/GamePage';

type GameComponentProps = {
  onGameOver: (score: number, metadata: Record<string, unknown>) => void;
  onScoreChange: (score: number) => void;
};

type GameResult = {
  score: number;
  metadata: Record<string, unknown>;
  durationMs: number;
};

type Props = {
  gameKey: GameKey;
  title: string;
  subtitle: string;
  GameComponent: ComponentType<GameComponentProps>;
};

export function GameSessionPage({
  gameKey,
  title,
  subtitle,
  GameComponent,
}: Props) {
  const { user, isAuthenticated } = useAuthAccess();
  const leaderboard = useGameLeaderboard(gameKey);
  const submitScore = useSubmitGameScore();
  const [score, setScore] = useState(0);
  const [resetSignal, setResetSignal] = useState(0);
  const [gameStartedAt, setGameStartedAt] = useState(() => Date.now());
  const [gameResult, setGameResult] = useState<GameResult | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleGameOver = useCallback(
    (finalScore: number, metadata: Record<string, unknown>) => {
      setGameResult({
        score: finalScore,
        metadata,
        durationMs: Date.now() - gameStartedAt,
      });
      setSubmitted(false);
    },
    [gameStartedAt],
  );

  async function submitCurrentScore() {
    if (!gameResult || submitted) return;

    const payload: SubmitGameScoreRequest = {
      score: {
        score: gameResult.score,
        duration_ms: gameResult.durationMs,
        metadata: gameResult.metadata,
      },
    };

    await submitScore.mutateAsync({ gameKey, payload });
    setSubmitted(true);
  }

  function playAgain() {
    setGameResult(null);
    setSubmitted(false);
    setScore(0);
    setGameStartedAt(Date.now());
    setResetSignal((value) => value + 1);
  }

  return (
    <section className={pageClass}>
      <div className={headerClass}>
        <h1 className={titleClass}>{title}</h1>
        <p className={subtitleClass}>{subtitle}</p>
      </div>

      <div className={layoutClass}>
        <div className={gameColumnClass}>
          <div className={desktopScorePanelClass}>
            <GameScorePanel
              score={score}
              personalBest={leaderboard.data?.personal_best ?? null}
            />
          </div>
          <GameComponent
            key={resetSignal}
            onGameOver={handleGameOver}
            onScoreChange={setScore}
          />
          <div className={mobileScorePanelClass}>
            <GameScorePanel
              score={score}
              personalBest={leaderboard.data?.personal_best ?? null}
            />
          </div>
          {submitScore.error && <ErrorState error={submitScore.error} />}
          {gameResult && (
            <GameOverPanel
              score={gameResult.score}
              isAuthenticated={isAuthenticated}
              isSubmitting={submitScore.isPending}
              submitted={submitted}
              onSubmit={submitCurrentScore}
              onPlayAgain={playAgain}
            />
          )}
        </div>
        <GameLeaderboard
          items={leaderboard.data?.leaderboard ?? []}
          currentUserId={user?.id ?? null}
          isLoading={leaderboard.isLoading}
          error={leaderboard.error}
        />
      </div>
    </section>
  );
}
