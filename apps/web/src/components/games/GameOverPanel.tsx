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
    ? 'Score submitted'
    : isSubmitting
      ? 'Submitting...'
      : 'Submit score';
  let scoreAction = (
    <Link to="/sign_in" className={linkClass}>
      Sign in to save your score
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
      <h2 className={titleClass}>Game over</h2>
      <p className={scoreClass}>Final score: {score}</p>
      <div className={actionsClass}>
        <Button variant="secondary" onClick={onPlayAgain}>
          Play again
        </Button>
        {scoreAction}
      </div>
    </Card>
  );
}
