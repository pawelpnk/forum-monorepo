const postTimestampFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
});

export function formatPostTimestamp(value: string) {
  return postTimestampFormatter.format(new Date(value));
}
