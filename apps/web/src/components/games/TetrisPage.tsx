import { useCallback, useState } from 'react';
import { debugInfo, type SubmitGameScoreRequest } from '@forum/shared';
import { TetrisGame } from '../../features/games/tetris/TetrisGame';
import { useGameLeaderboard } from '../../hooks/queries/games/useGameLeaderboard';
import { useSubmitGameScore } from '../../hooks/queries/games/useSubmitGameScore';
import { useAuth } from '../../ui/auth/useAuth';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { GameLeaderboard } from './GameLeaderboard';
import { GameOverPanel } from './GameOverPanel';
import { GameScorePanel } from './GameScorePanel';

type GameResult = {
  score: number;
  metadata: Record<string, unknown>;
  durationMs: number;
};

const pageClass = 'space-y-6';
const headerClass = 'space-y-2';
const titleClass =
  'text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50';
const subtitleClass = 'text-sm text-zinc-600 dark:text-zinc-400';
const layoutClass = 'grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]';
const gameColumnClass = 'space-y-4';
const desktopScorePanelClass = 'hidden lg:block';
const mobileScorePanelClass = 'lg:hidden';

export function TetrisPage() {
  const { user, status } = useAuth();
  const leaderboard = useGameLeaderboard('tetris');
  const submitScore = useSubmitGameScore();
  const [score, setScore] = useState(0);
  const [resetSignal, setResetSignal] = useState(0);
  const [gameStartedAt, setGameStartedAt] = useState(() => Date.now());
  const [gameResult, setGameResult] = useState<GameResult | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const isAuthenticated = status === 'authenticated' && Boolean(user);
  const currentScorePayload = gameResult
    ? scorePayloadFromGameResult(gameResult)
    : null;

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
    debugInfo('score-submit-button', 'submitCurrentScore invoked', {
      hasGameResult: Boolean(gameResult),
      submitted,
      payload: currentScorePayload,
    });

    if (!gameResult || submitted) {
      debugInfo('score-submit-button', 'submit skipped before mutation', {
        hasGameResult: Boolean(gameResult),
        submitted,
        payload: currentScorePayload,
      });
      return;
    }

    const payload = scorePayloadFromGameResult(gameResult);

    await submitScore.mutateAsync({ gameKey: 'tetris', payload });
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
        <h1 className={titleClass}>Tetris</h1>
        <p className={subtitleClass}>
          Arrow keys move and rotate. Space drops the active piece.
        </p>
      </div>

      <div className={layoutClass}>
        <div className={gameColumnClass}>
          <div className={desktopScorePanelClass}>
            <GameScorePanel
              score={score}
              personalBest={leaderboard.data?.personal_best ?? null}
            />
          </div>
          <TetrisGame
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
              debugGameKey="tetris"
              debugScorePayload={currentScorePayload}
              debugSubmitError={submitScore.error}
              debugSubmitSuccess={submitScore.isSuccess}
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

function scorePayloadFromGameResult(
  gameResult: GameResult,
): SubmitGameScoreRequest {
  return {
    score: {
      score: gameResult.score,
      duration_ms: gameResult.durationMs,
      metadata: gameResult.metadata,
    },
  };
}
