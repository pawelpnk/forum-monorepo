import { useState } from 'react';
import type { Poll } from '@forum/shared';
import { useVotePoll } from '../../hooks/queries/polls/useVotePoll';
import { joinClasses } from '../../helpers/joinClasses';
import { useAuthAccess } from '../../ui/auth/useAuthAccess';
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

const VOTING_LABEL = 'Voting...';
const VOTE_LABEL = 'Vote';
const SIGN_IN_TO_VOTE_LABEL = 'Sign in to vote';
const TOTAL_VOTES_SUFFIX = 'total votes';

export function PollView({ poll, topicId }: Props) {
  const { isAuthenticated } = useAuthAccess();
  const votePoll = useVotePoll();
  const [selectedOptionId, setSelectedOptionId] = useState<number | null>(null);
  const displayedPoll = votePoll.data?.poll ?? poll;
  const showResults =
    displayedPoll.expired || displayedPoll.user_voted || !isAuthenticated;
  const canVote = displayedPoll.can_vote;
  const remainingText = pollRemainingText(displayedPoll);
  const pollRadioName = `poll-${displayedPoll.id}`;
  const isVoting = votePoll.isPending;
  const hasSelectedOption = selectedOptionId !== null;
  const voteDisabled = !canVote || !hasSelectedOption || isVoting;
  const optionInputDisabled = !canVote || isVoting;
  const voteButtonLabel = isVoting ? VOTING_LABEL : VOTE_LABEL;
  const footerHint = isAuthenticated
    ? `${displayedPoll.total_votes} ${TOTAL_VOTES_SUFFIX}`
    : SIGN_IN_TO_VOTE_LABEL;

  function submitVote() {
    if (!canVote || selectedOptionId === null) return;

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
        {displayedPoll.options.map((option) => {
          const isSelectedOption = selectedOptionId === option.id;
          const isVotedOption = displayedPoll.user_vote_option_id === option.id;
          const resultOptionClassName = joinClasses(
            optionLabelClass,
            isVotedOption && votedClass,
          );
          const selectableOptionClassName = joinClasses(
            optionLabelClass,
            isSelectedOption && selectedOptionClass,
          );
          const optionResultText = `${option.percentage}% (${option.votes_count})`;
          const optionBarStyle = { width: `${option.percentage}%` };

          function selectOption() {
            setSelectedOptionId(option.id);
          }

          if (showResults) {
            return (
              <div key={option.id} className={resultOptionClassName}>
                <div className={resultWrapperClass}>
                  <div className={resultHeaderClass}>
                    <span className={resultBodyClass}>{option.body}</span>
                    <span className={resultMetaClass}>{optionResultText}</span>
                  </div>
                  <div className={barTrackClass}>
                    <div className={barFillClass} style={optionBarStyle} />
                  </div>
                </div>
              </div>
            );
          }

          return (
            <label key={option.id} className={selectableOptionClassName}>
              <input
                type="radio"
                name={pollRadioName}
                disabled={optionInputDisabled}
                checked={isSelectedOption}
                onChange={selectOption}
              />
              <span>{option.body}</span>
            </label>
          );
        })}
      </div>

      <div className={footerClass}>
        <span className={hintClass}>{footerHint}</span>

        {!showResults && (
          <Button size="sm" disabled={voteDisabled} onClick={submitVote}>
            {voteButtonLabel}
          </Button>
        )}
      </div>

      {votePoll.error && <ErrorState error={votePoll.error} />}
    </div>
  );
}
