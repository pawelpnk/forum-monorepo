export function targetIdFromHash(hash: string) {
  const normalizedHash = hash.startsWith('#') ? hash.slice(1) : hash;
  const match = normalizedHash.match(/^lounge-(post|reply)-(\d+)$/);

  return match ? normalizedHash : null;
}
