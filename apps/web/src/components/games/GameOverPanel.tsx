import { Link } from '@tanstack/react-router';
import { debugInfo } from '@forum/shared';
import { Button } from '../../ui/primitives/button/Button';
import { Card } from '../../ui/primitives/card/Card';

type Props = {
  score: number;
  isAuthenticated: boolean;
  isSubmitting: boolean;
  submitted: boolean;
  onSubmit: () => void;
  onPlayAgain: () => void;
  debugGameKey?: string;
  debugScorePayload?: unknown;
  debugSubmitError?: unknown;
  debugSubmitSuccess?: boolean;
};

const cardClass = 'space-y-4 p-5';
const titleClass = 'text-lg font-semibold text-zinc-950 dark:text-zinc-50';
const scoreClass = 'text-sm text-zinc-600 dark:text-zinc-400';
const actionsClass = 'flex flex-wrap items-center gap-2';
const linkClass =
  'text-sm font-medium text-sky-700 hover:text-sky-800 dark:text-sky-300 dark:hover:text-sky-200';

export function GameOverPanel({
  score,
  isAuthenticated,
  isSubmitting,
  submitted,
  onSubmit,
  onPlayAgain,
  debugGameKey,
  debugScorePayload,
  debugSubmitError,
  debugSubmitSuccess,
}: Props) {
  const submitDisabled = isSubmitting || submitted;

  function handleSubmitClick() {
    debugInfo('score-submit-button', 'button click', {
      gameKey: debugGameKey,
      mutationState: {
        pending: isSubmitting,
        error: Boolean(debugSubmitError),
        success: Boolean(debugSubmitSuccess),
      },
      disabled: submitDisabled,
      scorePayload: debugScorePayload,
    });
    onSubmit();
  }

  return (
    <Card className={cardClass}>
      <h2 className={titleClass}>Game over</h2>
      <p className={scoreClass}>Final score: {score}</p>
      <div className={actionsClass}>
        <Button variant="secondary" onClick={onPlayAgain}>
          Play again
        </Button>
        {isAuthenticated ? (
          <Button onClick={handleSubmitClick} disabled={submitDisabled}>
            {submitted
              ? 'Score submitted'
              : isSubmitting
                ? 'Submitting...'
                : 'Submit score'}
          </Button>
        ) : (
          <Link to="/sign_in" className={linkClass}>
            Sign in to save your score
          </Link>
        )}
      </div>
    </Card>
  );
}
