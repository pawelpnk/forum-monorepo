import type { FilePackageStatus } from '@forum/shared';

export const cardClass = 'p-5';
export const errorClass = 'text-sm text-rose-600 dark:text-rose-400';
export const packageHeaderClass = 'flex flex-wrap items-start justify-between gap-3';
export const packageNameClass = 'text-base font-semibold text-zinc-950 dark:text-zinc-50';
export const metadataGridClass = `
  mt-4 grid gap-3 text-sm text-zinc-600 dark:text-zinc-400 sm:grid-cols-2 lg:grid-cols-4
`;
export const metadataLabelClass = 'text-xs uppercase text-zinc-500 dark:text-zinc-500';
export const actionsClass = 'mt-4 flex flex-wrap gap-2';
export const statusBadgesClass = 'flex flex-wrap gap-2';
export const downloadLinkClass = `
  inline-flex items-center justify-center rounded-xl bg-zinc-950 px-3 py-2 text-sm font-medium text-zinc-100
  transition hover:bg-black dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white
`;
export const statusBadgeBaseClass = 'inline-flex rounded-full px-2.5 py-1 text-xs font-medium';
export const statusClasses: Record<FilePackageStatus, string> = {
  pending: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200',
  processing: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200',
  ready: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200',
  failed: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200',
};
export const visibilityBadgeClass = `
  inline-flex rounded-full bg-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-700 dark:bg-zinc-800
  dark:text-zinc-200
`;
export const copiedTextClass = 'self-center text-sm font-medium text-emerald-700 dark:text-emerald-300';
