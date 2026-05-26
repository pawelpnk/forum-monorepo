export function pageFromSearch(search: unknown): number {
  const rawPage = pageValue(search);
  const page = Number(rawPage);

  return Number.isInteger(page) && page > 0 ? page : 1;
}

function pageValue(search: unknown) {
  if (typeof search === 'string') {
    return new URLSearchParams(search).get('page');
  }

  if (search && typeof search === 'object' && 'page' in search) {
    const value = (search as { page?: unknown }).page;

    return Array.isArray(value) ? value[0] : value;
  }

  return null;
}
