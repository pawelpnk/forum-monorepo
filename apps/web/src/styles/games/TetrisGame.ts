import type { TetrisBoardCell } from '../../utils/games/tetris/tetrisBoardView';

export const wrapperClass = 'space-y-4';
export const gameLayoutClass =
  'space-y-3 lg:grid lg:grid-cols-[auto_minmax(12rem,16rem)] lg:items-start lg:gap-4 lg:space-y-0';
export const playAreaClass = 'flex flex-col items-center gap-3 lg:block';
export const controlsClass = 'grid grid-cols-3 gap-1 [&_button]:min-w-0 [&_button]:w-full [&_button]:px-1.5';
export const boardClass =
  'grid w-fit rounded-lg border-2 border-zinc-400 bg-zinc-100 p-1.5 shadow-sm dark:border-zinc-600 dark:bg-zinc-950 sm:p-2';
export const cellClass = 'h-4 w-4 border border-zinc-300 sm:h-6 sm:w-6 lg:h-7 lg:w-7 dark:border-zinc-700';
export const emptyCellClass = 'bg-white dark:bg-zinc-900';
export const filledCellClass = 'bg-sky-500 dark:bg-sky-400';
export const activeCellClass = 'bg-amber-300 dark:bg-amber-300';
export const ghostCellClass = 'border-amber-500/80 bg-amber-300/20 dark:border-amber-200/70 dark:bg-amber-200/15';
export const sidePanelClass =
  'hidden w-full max-w-sm space-y-4 rounded-lg border border-zinc-300 bg-white p-3 dark:border-zinc-700 dark:bg-zinc-950 lg:block lg:w-56';
export const mobileInfoClass =
  'flex max-w-full flex-wrap items-center gap-2 rounded-lg border border-zinc-300 bg-white p-2 dark:border-zinc-700 dark:bg-zinc-950 lg:hidden';
export const mobileNextClass = 'flex items-center gap-2 rounded-md bg-zinc-50 px-2 py-1 dark:bg-zinc-900';
export const mobileStatsClass = 'grid grid-cols-3 gap-x-3 rounded-md bg-zinc-50 px-2 py-1 dark:bg-zinc-900';
export const mobileStatusClass =
  'rounded-md bg-zinc-100 px-2 py-1 text-xs font-medium text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300';
export const mobileToggleLabelClass =
  'flex items-center gap-1 rounded-md bg-zinc-50 px-2 py-1 text-xs text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300';
export const mobileStatLabelClass = 'text-[0.625rem] uppercase text-zinc-500 dark:text-zinc-400';
export const mobileStatValueClass = 'text-xs font-semibold text-zinc-950 dark:text-zinc-50';
export const panelSectionClass = 'space-y-2';
export const panelTitleClass = 'text-xs font-semibold uppercase text-zinc-500 dark:text-zinc-400';
export const previewWrapperClass =
  'flex min-h-24 items-center justify-center rounded-md border border-zinc-300 bg-zinc-50 p-3 dark:border-zinc-700 dark:bg-zinc-900';
export const previewGridClass = 'grid w-fit';
export const previewCellClass = 'h-5 w-5 border border-zinc-300 sm:h-6 sm:w-6 dark:border-zinc-700';
export const mobilePreviewCellClass = 'h-3 w-3 border border-zinc-300 dark:border-zinc-700';
export const previewEmptyCellClass = 'border-transparent bg-transparent';
export const statsClass = 'divide-y divide-zinc-200 text-sm text-zinc-700 dark:divide-zinc-800 dark:text-zinc-300';
export const statRowClass = 'flex items-center justify-between gap-4 py-2';
export const statLabelClass = 'text-zinc-500 dark:text-zinc-400';
export const statValueClass = 'font-medium text-zinc-950 dark:text-zinc-50';
export const toggleLabelClass = 'flex w-fit items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300';
export const checkboxClass = 'h-4 w-4 accent-zinc-950 dark:accent-zinc-100';
export const touchControlsClass = 'mt-2 flex w-full max-w-xs flex-col items-center gap-2 lg:hidden';
export const touchControlsGridClass = 'grid w-fit grid-cols-3 gap-2';
export const touchControlsBottomClass = 'grid w-full grid-cols-2 gap-2';
export const touchSpacerClass = 'h-14 w-14';
export const touchButtonClass =
  'flex h-14 w-14 touch-none select-none items-center justify-center rounded-lg border border-zinc-300 bg-white text-xl font-semibold text-zinc-950 shadow-sm transition active:scale-95 active:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:active:bg-zinc-800';
export const touchWideButtonClass = 'w-full px-3 text-sm';

export function tetrisCellClassFor(cell: TetrisBoardCell) {
  if (cell === 'active') return activeCellClass;
  if (cell === 'ghost') return ghostCellClass;
  if (cell) return filledCellClass;

  return emptyCellClass;
}

export function tetrisCellKindFor(cell: TetrisBoardCell) {
  if (cell === 'active') return 'active';
  if (cell === 'ghost') return 'ghost';
  if (cell) return 'filled';

  return 'empty';
}
