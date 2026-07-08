import { useCallback, useState } from 'react';
import type { GameKey, SubmitGameScoreRequest } from '@forum/shared';
import { SpiderSolitaireGame } from '../../features/games/spiderSolitaire/SpiderSolitaireGame';
import type { SpiderSolitaireDifficulty } from '../../features/games/spiderSolitaire/spiderSolitaireEngine';
import { useGameLeaderboard } from '../../hooks/queries/games/useGameLeaderboard';
import { useSubmitGameScore } from '../../hooks/queries/games/useSubmitGameScore';
import { useAuth } from '../../ui/auth/useAuth';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { GameLeaderboard } from './GameLeaderboard';
import { GameOverPanel } from './GameOverPanel';
import { GameScorePanel } from './GameScorePanel';

type GameResult = {
  gameKey: SpiderSolitaireLeaderboardKey;
  score: number;
  metadata: Record<string, unknown>;
  durationMs: number;
};

type SpiderSolitaireLeaderboardKey = Extract<
  GameKey,
  'spider_solitaire_easy' | 'spider_solitaire_medium' | 'spider_solitaire_hard'
>;

const leaderboardKeys: Record<
  SpiderSolitaireDifficulty,
  SpiderSolitaireLeaderboardKey
> = {
  easy: 'spider_solitaire_easy',
  medium: 'spider_solitaire_medium',
  hard: 'spider_solitaire_hard',
};

const pageClass = 'min-w-0 max-w-full overflow-x-hidden space-y-6';
const headerClass = 'space-y-2';
const titleClass =
  'text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50';
const subtitleClass = 'text-sm text-zinc-600 dark:text-zinc-400';
const layoutClass =
  'grid min-w-0 max-w-full gap-6 min-[1500px]:grid-cols-[minmax(0,1fr)_22rem]';
const gameColumnClass = 'min-w-0 max-w-full space-y-4';
const desktopScorePanelClass = 'hidden min-[1500px]:block';
const mobileScorePanelClass = 'min-[1500px]:hidden';

export function SpiderSolitairePage() {
  const { user, status } = useAuth();
  const submitScore = useSubmitGameScore();
  const [difficulty, setDifficulty] =
    useState<SpiderSolitaireDifficulty>('easy');
  const gameKey = leaderboardKeys[difficulty];
  const leaderboard = useGameLeaderboard(gameKey);
  const [score, setScore] = useState(0);
  const [resetSignal, setResetSignal] = useState(0);
  const [gameStartedAt, setGameStartedAt] = useState(() => Date.now());
  const [gameResult, setGameResult] = useState<GameResult | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const isAuthenticated = status === 'authenticated' && Boolean(user);

  const handleRunEnd = useCallback(
    (finalScore: number, metadata: Record<string, unknown>) => {
      const resultDifficulty =
        typeof metadata.difficulty === 'string'
          ? (metadata.difficulty as SpiderSolitaireDifficulty)
          : difficulty;
      const completedBoards =
        typeof metadata.completed_boards === 'number'
          ? metadata.completed_boards
          : 0;
      const completedSequences =
        typeof metadata.completed_sequences === 'number'
          ? metadata.completed_sequences
          : 0;
      const endedManually = metadata.run_end_reason === 'manual';

      if (
        !endedManually &&
        finalScore <= 0 &&
        completedBoards <= 0 &&
        completedSequences <= 0
      ) {
        return;
      }

      setGameResult({
        gameKey: leaderboardKeys[resultDifficulty],
        score: finalScore,
        metadata,
        durationMs: Date.now() - gameStartedAt,
      });
      setSubmitted(false);
    },
    [difficulty, gameStartedAt],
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

    await submitScore.mutateAsync({ gameKey: gameResult.gameKey, payload });
    setSubmitted(true);
  }

  const resetPageGameState = useCallback(() => {
    setGameResult(null);
    setSubmitted(false);
    setScore(0);
    setGameStartedAt(Date.now());
  }, []);

  const handleDifficultyChange = useCallback(
    (nextDifficulty: SpiderSolitaireDifficulty) => {
      setDifficulty(nextDifficulty);
      resetPageGameState();
    },
    [resetPageGameState],
  );

  function playAgain() {
    resetPageGameState();
    setResetSignal((value) => value + 1);
  }

  return (
    <section className={pageClass} data-testid="spider-solitaire-page">
      <div className={headerClass}>
        <h1 className={titleClass}>Spider Solitaire</h1>
        <p className={subtitleClass}>
          Build same-suit runs from King to Ace, clear boards, and keep a
          cumulative run alive.
        </p>
      </div>

      <div className={layoutClass} data-testid="spider-solitaire-layout">
        <div className={gameColumnClass} data-testid="spider-game-column">
          <div className={desktopScorePanelClass}>
            <GameScorePanel
              score={score}
              personalBest={leaderboard.data?.personal_best ?? null}
            />
          </div>
          <SpiderSolitaireGame
            key={resetSignal}
            initialDifficulty={difficulty}
            onDifficultyChange={handleDifficultyChange}
            onGameReset={resetPageGameState}
            onRunEnd={handleRunEnd}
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
