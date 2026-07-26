import type { SnakeCellKind } from '../../utils/games/snake/snakeTypes';

export const wrapperClass = 'space-y-4';
export const playAreaClass = 'flex flex-col items-center gap-3 lg:items-start';
export const controlsClass = 'hidden flex-wrap items-center gap-2 lg:flex';
export const boardClass =
  'grid w-fit rounded-lg border-2 border-zinc-400 bg-zinc-100 p-1.5 shadow-sm dark:border-zinc-600 dark:bg-zinc-950 sm:p-2';
export const cellClass =
  'h-4 w-4 border border-zinc-300 sm:h-5 sm:w-5 lg:h-6 lg:w-6 xl:h-7 xl:w-7 dark:border-zinc-700';
export const emptyCellClass = 'bg-white dark:bg-zinc-900';
export const snakeCellClass = 'bg-emerald-500 dark:bg-emerald-400';
export const foodCellClass = 'bg-rose-500';
export const statusClass = 'text-sm text-zinc-600 dark:text-zinc-400';
export const mobileInfoClass =
  'flex max-w-full flex-wrap items-center gap-2 rounded-lg border border-zinc-300 bg-white p-2 dark:border-zinc-700 dark:bg-zinc-950 lg:hidden';
export const mobileStatsClass = 'grid grid-cols-3 gap-x-3 rounded-md bg-zinc-50 px-2 py-1 dark:bg-zinc-900';
export const mobileStatusClass =
  'rounded-md bg-zinc-100 px-2 py-1 text-xs font-medium text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300';
export const mobileStatLabelClass = 'text-[0.625rem] uppercase text-zinc-500 dark:text-zinc-400';
export const mobileStatValueClass = 'text-xs font-semibold text-zinc-950 dark:text-zinc-50';
export const touchControlsClass = 'mt-2 flex w-full max-w-xs flex-col items-center gap-2 lg:hidden';
export const touchControlsGridClass = 'grid w-fit grid-cols-3 gap-2';
export const touchControlsBottomClass = 'grid w-full grid-cols-2 gap-2';
export const touchSpacerClass = 'h-14 w-14';
export const touchButtonClass =
  'flex h-14 w-14 touch-none select-none items-center justify-center rounded-lg border border-zinc-300 bg-white text-xl font-semibold text-zinc-950 shadow-sm transition active:scale-95 active:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:active:bg-zinc-800';
export const touchWideButtonClass = 'w-full px-3 text-sm';

export function snakeCellClassFor(kind: SnakeCellKind) {
  if (kind === 'snake') return snakeCellClass;
  if (kind === 'food') return foodCellClass;

  return emptyCellClass;
}
