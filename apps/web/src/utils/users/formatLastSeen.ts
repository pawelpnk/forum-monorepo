const minuteMs = 60 * 1000;
const hourMs = 60 * minuteMs;

const olderDateFormatter = new Intl.DateTimeFormat('en', {
  month: 'long',
  day: 'numeric',
  year: 'numeric',
});

export function formatLastSeen(
  lastSeenAt: string | null,
  now = new Date(),
): string {
  if (!lastSeenAt) return 'Last seen unknown';

  const lastSeenDate = new Date(lastSeenAt);
  const diffMs = Math.max(now.getTime() - lastSeenDate.getTime(), 0);
  const diffMinutes = Math.max(Math.floor(diffMs / minuteMs), 1);

  if (diffMs < hourMs) {
    return `Last seen ${diffMinutes} ${pluralize('minute', diffMinutes)} ago`;
  }

  if (isYesterday(lastSeenDate, now)) {
    return 'Last seen yesterday';
  }

  return `Last seen ${olderDateFormatter.format(lastSeenDate)}`;
}

function isYesterday(date: Date, now: Date): boolean {
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);

  return (
    date.getFullYear() === yesterday.getFullYear() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getDate() === yesterday.getDate()
  );
}

function pluralize(word: string, count: number): string {
  return count === 1 ? word : `${word}s`;
}
