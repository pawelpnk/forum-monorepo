import type { Poll } from '@forum/shared';

const minuteMs = 60 * 1000;
const hourMs = 60 * minuteMs;
const dayMs = 24 * hourMs;

export function pollDurationText(poll: Poll): string {
  if (!poll.closes_at) return 'Duration: No limit';

  const createdAtTime = new Date(poll.created_at).getTime();
  const closesAtTime = new Date(poll.closes_at).getTime();

  if (Number.isNaN(createdAtTime) || Number.isNaN(closesAtTime)) {
    return 'Duration: Unknown';
  }

  return `Duration: ${formatDuration(closesAtTime - createdAtTime, 'round')}`;
}

export function pollRemainingText(poll: Poll): string | null {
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

  return rounding === 'round'
    ? formatOriginalDuration(normalizedDurationMs)
    : formatRemainingDuration(normalizedDurationMs);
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
