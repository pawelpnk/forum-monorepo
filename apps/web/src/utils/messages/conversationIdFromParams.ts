export function conversationIdFromParams(
  params: Record<string, string | undefined>,
): number | null {
  const rawValue = params.conversationId;
  if (!rawValue) return null;

  const parsed = Number(rawValue);
  return Number.isFinite(parsed) ? parsed : null;
}
