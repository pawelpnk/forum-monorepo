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
const metadataClass =
  'mt-1 flex items-center justify-between gap-3 text-xs text-zinc-500 dark:text-zinc-500';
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

function pollDurationText(poll: Poll): string {
  if (!poll.closes_at) return 'Duration: No limit';

  const createdAtTime = new Date(poll.created_at).getTime();
  const closesAtTime = new Date(poll.closes_at).getTime();

  if (Number.isNaN(createdAtTime) || Number.isNaN(closesAtTime)) {
    return 'Duration: Unknown';
  }

  return `Duration: ${formatDuration(closesAtTime - createdAtTime, 'round')}`;
}

function pollRemainingText(poll: Poll): string | null {
  if (!poll.closes_at) return null;
  if (poll.expired) return 'Poll closed';

  const closesAtTime = new Date(poll.closes_at).getTime();
  if (Number.isNaN(closesAtTime)) return null;

  const diffMs = closesAtTime - Date.now();
  if (diffMs <= 0) return 'Poll closed';

  return `Ends in ${formatDuration(diffMs, 'ceil')}`;
}

function formatDuration(
  durationMs: number,
  rounding: 'ceil' | 'round',
): string {
  const normalizedDurationMs = Math.max(durationMs, minuteMs);

  if (rounding === 'round') {
    return formatOriginalDuration(normalizedDurationMs);
  }

  return formatRemainingDuration(normalizedDurationMs);
}

function formatOriginalDuration(durationMs: number): string {
  if (durationMs >= dayMs) {
    const days = Math.max(Math.round(durationMs / dayMs), 1);
    return `${days} ${pluralize('day', days)}`;
  }

  if (durationMs >= hourMs / 2) {
    const hours = Math.max(Math.round(durationMs / hourMs), 1);
    return `${hours} ${pluralize('hour', hours)}`;
  }

  const minutes = Math.max(Math.round(durationMs / minuteMs), 1);
  return `${minutes} ${pluralize('minute', minutes)}`;
}

function formatRemainingDuration(durationMs: number): string {
  if (durationMs < hourMs) {
    const minutes = Math.max(Math.ceil(durationMs / minuteMs), 1);
    return `${minutes} ${pluralize('minute', minutes)}`;
  }

  if (durationMs < dayMs) {
    const hours = Math.max(Math.ceil(durationMs / hourMs), 1);
    return `${hours} ${pluralize('hour', hours)}`;
  }

  const days = Math.max(Math.ceil(durationMs / dayMs), 1);
  return `${days} ${pluralize('day', days)}`;
}

function pluralize(word: string, count: number): string {
  return count === 1 ? word : `${word}s`;
}
