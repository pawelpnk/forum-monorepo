import { useState } from 'react';
import type { Poll } from '@forum/shared';
import { useVotePoll } from '../../hooks/queries/polls/useVotePoll';
import { joinClasses } from '../../helpers/joinClasses';
import { useAuth } from '../../ui/auth/useAuth';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { Button } from '../../ui/primitives/button/Button';

type Props = {
  poll: Poll;
  topicId?: number;
};

const wrapperClass =
  'mt-4 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950';
const questionClass = 'text-sm font-semibold text-zinc-950 dark:text-zinc-50';
const statusClass = 'mt-1 text-xs text-zinc-500 dark:text-zinc-500';
const optionsClass = 'mt-3 space-y-3';
const optionLabelClass =
  'flex cursor-pointer items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100';
const selectedOptionClass = 'border-zinc-950 dark:border-zinc-100';
const resultHeaderClass = 'flex items-center justify-between gap-3 text-sm';
const resultBodyClass = 'font-medium text-zinc-800 dark:text-zinc-100';
const resultMetaClass = 'text-xs text-zinc-500 dark:text-zinc-500';
const resultWrapperClass = 'w-full';
const barTrackClass =
  'mt-2 h-2 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800';
const barFillClass = 'h-full rounded-full bg-zinc-950 dark:bg-zinc-100';
const footerClass = 'mt-4 flex items-center justify-between gap-3';
const hintClass = 'text-xs text-zinc-500 dark:text-zinc-500';
const votedClass = 'ring-2 ring-emerald-500/50';

const minuteMs = 60 * 1000;
const hourMs = 60 * minuteMs;
const dayMs = 24 * hourMs;

export function PollView({ poll, topicId }: Props) {
  const { status } = useAuth();
  const votePoll = useVotePoll();
  const [selectedOptionId, setSelectedOptionId] = useState<number | null>(null);
  const displayedPoll = votePoll.data?.poll ?? poll;
  const isAuthenticated = status === 'authenticated';
  const showResults =
    displayedPoll.expired || displayedPoll.user_voted || !isAuthenticated;
  const canVote = displayedPoll.can_vote;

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
      <p className={statusClass}>{pollStatusText(displayedPoll)}</p>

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

function pollStatusText(poll: Poll): string {
  if (poll.expired) return 'Poll closed';
  if (!poll.closes_at) return 'Poll open';

  const closesAtTime = new Date(poll.closes_at).getTime();
  if (Number.isNaN(closesAtTime)) return 'Poll open';

  const diffMs = Math.max(closesAtTime - Date.now(), minuteMs);

  if (diffMs < hourMs) {
    const minutes = Math.ceil(diffMs / minuteMs);
    return `Ends in ${minutes} ${pluralize('minute', minutes)}`;
  }

  if (diffMs < 2 * dayMs) {
    const hours = Math.ceil(diffMs / hourMs);
    return `Ends in ${hours} ${pluralize('hour', hours)}`;
  }

  const days = Math.ceil(diffMs / dayMs);
  return `Ends in ${days} ${pluralize('day', days)}`;
}

function pluralize(word: string, count: number): string {
  return count === 1 ? word : `${word}s`;
}
