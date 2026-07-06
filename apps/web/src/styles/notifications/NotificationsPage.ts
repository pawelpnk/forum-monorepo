export const pageClass = 'mx-auto w-full max-w-3xl';
export const titleClass = 'text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50';
export const subtitleClass = 'mt-2 text-sm text-zinc-600 dark:text-zinc-400';
export const listClass = 'mt-8 space-y-3';
export const itemBaseClass = 'rounded-xl border p-4';
export const unreadItemClass = 'border-zinc-300 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900';
export const readItemClass = 'border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950';
export const actorLinkClass = `
  font-medium text-sky-700 transition hover:text-sky-800 dark:text-sky-300 dark:hover:text-sky-200
`;
export const itemTitleClass = 'mt-1 text-sm text-zinc-900 dark:text-zinc-100';
export const itemBodyClass = 'mt-2 text-sm text-zinc-600 dark:text-zinc-400';
export const itemFooterClass = 'mt-3 flex items-center justify-between gap-3';
export const itemMetaClass = 'text-xs text-zinc-500 dark:text-zinc-500';
export const loadMoreWrapperClass = 'mt-6 flex justify-center';
export const loadingClass = 'mt-8 text-sm text-zinc-600 dark:text-zinc-400';

export function notificationItemClass(isUnread: boolean) {
  return `${itemBaseClass} ${isUnread ? unreadItemClass : readItemClass}`;
}
