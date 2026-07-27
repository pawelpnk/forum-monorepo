export const containerClass = 'flex flex-col items-end gap-2';
export const controlsClass = 'flex items-center gap-2';
export const controlSurfaceClass = `
  inline-flex h-9 items-center justify-center rounded-xl border border-zinc-300 bg-white text-zinc-700
  dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200
`;
export const iconButtonClass = `
  ${controlSurfaceClass} w-9 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-60
  dark:hover:bg-zinc-900
`;
export const scoreBadgeClass = `${controlSurfaceClass} min-w-9 px-2 text-sm font-semibold tabular-nums`;
export const activeLikeClass = `
  border-emerald-300 bg-emerald-100 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/60
  dark:text-emerald-200
`;
export const activeDislikeClass = `
  border-rose-300 bg-rose-100 text-rose-900 dark:border-rose-700 dark:bg-rose-950/60 dark:text-rose-200
`;
export const errorWrapperClass = 'max-w-sm';
