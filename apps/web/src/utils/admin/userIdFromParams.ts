export function userIdFromParams(
  params: Record<string, string | undefined>,
): number | null {
  const value = Number(params.userId);

  return Number.isInteger(value) && value > 0 ? value : null;
}
