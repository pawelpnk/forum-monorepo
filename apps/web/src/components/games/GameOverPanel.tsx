import { Link } from '@tanstack/react-router';
import { Button } from '../../ui/primitives/button/Button';
import { Card } from '../../ui/primitives/card/Card';
import {
  cardClass,
  titleClass,
  scoreClass,
  actionsClass,
  linkClass,
} from '../../styles/games/GameOverPanel';

type Props = {
  score: number;
  isAuthenticated: boolean;
  isSubmitting: boolean;
  submitted: boolean;
  onSubmit: () => void;
  onPlayAgain: () => void;
};

const SCORE_SUBMITTED_LABEL = 'Score submitted';
const SUBMITTING_SCORE_LABEL = 'Submitting...';
const SUBMIT_SCORE_LABEL = 'Submit score';
const SIGN_IN_TO_SAVE_SCORE_LABEL = 'Sign in to save your score';
const GAME_OVER_TITLE = 'Game over';
const FINAL_SCORE_LABEL = 'Final score';
const PLAY_AGAIN_LABEL = 'Play again';

export function GameOverPanel({
  score,
  isAuthenticated,
  isSubmitting,
  submitted,
  onSubmit,
  onPlayAgain,
}: Props) {
  const submitDisabled = isSubmitting || submitted;
  const submitButtonLabel = submitted
    ? SCORE_SUBMITTED_LABEL
    : isSubmitting
      ? SUBMITTING_SCORE_LABEL
      : SUBMIT_SCORE_LABEL;
  let scoreAction = (
    <Link to="/sign_in" className={linkClass}>
      {SIGN_IN_TO_SAVE_SCORE_LABEL}
    </Link>
  );

  if (isAuthenticated) {
    scoreAction = (
      <Button onClick={onSubmit} disabled={submitDisabled}>
        {submitButtonLabel}
      </Button>
    );
  }

  return (
    <Card className={cardClass}>
      <h2 className={titleClass}>{GAME_OVER_TITLE}</h2>
      <p className={scoreClass}>
        {FINAL_SCORE_LABEL}: {score}
      </p>
      <div className={actionsClass}>
        <Button variant="secondary" onClick={onPlayAgain}>
          {PLAY_AGAIN_LABEL}
        </Button>
        {scoreAction}
      </div>
    </Card>
  );
}
