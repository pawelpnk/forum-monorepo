import { useState } from 'react';
import type { Poll } from '@forum/shared';
import { useVotePoll } from '../../hooks/queries/polls/useVotePoll';
import { joinClasses } from '../../helpers/joinClasses';
import { useAuth } from '../../ui/auth/useAuth';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { Button } from '../../ui/primitives/button/Button';
import {
  pollDurationText,
  pollRemainingText,
} from '../../utils/polls/pollView';
import {
  wrapperClass,
  questionClass,
  metadataClass,
  optionsClass,
  optionLabelClass,
  selectedOptionClass,
  resultHeaderClass,
  resultBodyClass,
  resultMetaClass,
  resultWrapperClass,
  barTrackClass,
  barFillClass,
  footerClass,
  hintClass,
  votedClass,
} from '../../styles/polls/PollView';

type Props = {
  poll: Poll;
  topicId?: number;
};

export function PollView({ poll, topicId }: Props) {
  const { status } = useAuth();
  const votePoll = useVotePoll();
  const [selectedOptionId, setSelectedOptionId] = useState<number | null>(null);
  const displayedPoll = votePoll.data?.poll ?? poll;
  const isAuthenticated = status === 'authenticated';
  const showResults =
    displayedPoll.expired || displayedPoll.user_voted || !isAuthenticated;
  const canVote = displayedPoll.can_vote;
  const remainingText = pollRemainingText(displayedPoll);

  function submitVote() {
    if (!canVote || !selectedOptionId) return;

    votePoll.mutate({
      pollId: displayedPoll.id,
      pollOptionId: selectedOptionId,
      topicId,
    });
  }

  return (
    <div className={wrapperClass}>
      <h3 className={questionClass}>{displayedPoll.question}</h3>
      <div className={metadataClass}>
        <span>{pollDurationText(displayedPoll)}</span>
        {remainingText && <span>{remainingText}</span>}
      </div>

      <div className={optionsClass}>
        {displayedPoll.options.map((option) =>
          showResults ? (
            <div
              key={option.id}
              className={joinClasses(
                optionLabelClass,
                displayedPoll.user_vote_option_id === option.id && votedClass,
              )}
            >
              <div className={resultWrapperClass}>
                <div className={resultHeaderClass}>
                  <span className={resultBodyClass}>{option.body}</span>
                  <span className={resultMetaClass}>
                    {option.percentage}% ({option.votes_count})
                  </span>
                </div>
                <div className={barTrackClass}>
                  <div
                    className={barFillClass}
                    style={{ width: `${option.percentage}%` }}
                  />
                </div>
              </div>
            </div>
          ) : (
            <label
              key={option.id}
              className={joinClasses(
                optionLabelClass,
                selectedOptionId === option.id && selectedOptionClass,
              )}
            >
              <input
                type="radio"
                name={`poll-${displayedPoll.id}`}
                disabled={!canVote || votePoll.isPending}
                checked={selectedOptionId === option.id}
                onChange={() => setSelectedOptionId(option.id)}
              />
              <span>{option.body}</span>
            </label>
          ),
        )}
      </div>

      <div className={footerClass}>
        <span className={hintClass}>
          {isAuthenticated
            ? `${displayedPoll.total_votes} total votes`
            : 'Sign in to vote'}
        </span>

        {!showResults && (
          <Button
            size="sm"
            disabled={!canVote || !selectedOptionId || votePoll.isPending}
            onClick={submitVote}
          >
            {votePoll.isPending ? 'Voting...' : 'Vote'}
          </Button>
        )}
      </div>

      {votePoll.error && <ErrorState error={votePoll.error} />}
    </div>
  );
}
