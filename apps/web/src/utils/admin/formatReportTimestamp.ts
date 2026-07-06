const reportTimestampFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
  hour12: false,
});

export function formatReportTimestamp(value: string) {
  return reportTimestampFormatter.format(new Date(value));
}
