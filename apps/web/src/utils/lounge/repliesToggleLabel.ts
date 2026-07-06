export function repliesToggleLabel(repliesCount: number, expanded: boolean) {
  if (expanded) return 'Hide replies';

  return `Show ${repliesCount} ${repliesCount === 1 ? 'reply' : 'replies'}`;
}
