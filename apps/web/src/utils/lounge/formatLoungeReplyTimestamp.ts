const loungeReplyTimestampFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
});

export function formatLoungeReplyTimestamp(value: string) {
  return loungeReplyTimestampFormatter.format(new Date(value));
}
