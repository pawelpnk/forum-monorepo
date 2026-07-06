const loungePostTimestampFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
});

export function formatLoungePostTimestamp(value: string) {
  return loungePostTimestampFormatter.format(new Date(value));
}
