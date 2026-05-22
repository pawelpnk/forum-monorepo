export function mergeById<T extends { id: number }>(left: T[], right: T[]) {
  const itemsById = new Map<number, T>();

  [...left, ...right].forEach((item) => {
    itemsById.set(item.id, item);
  });

  return [...itemsById.values()].sort((first, second) => first.id - second.id);
}
