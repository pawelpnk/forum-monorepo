export const listClass = 'space-y-2';
export const itemClass = 'block rounded-xl border p-3 text-left transition hover:bg-zinc-50 dark:hover:bg-zinc-900';
export const activeItemClass = 'border-zinc-400 bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-900';
export const inactiveItemClass = 'border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950';
export const unreadItemClass = 'border-zinc-300 bg-zinc-50 shadow-sm dark:border-zinc-700 dark:bg-zinc-900';
export const rowClass = 'flex items-start justify-between gap-3';
export const titleClass = 'text-sm font-semibold text-zinc-950 dark:text-zinc-50';
export const titleRowClass = 'flex items-center gap-1.5';
export const unreadTitleClass = 'font-bold';
export const previewClass = 'mt-1 line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400';
export const metaClass = 'mt-2 text-xs text-zinc-500 dark:text-zinc-500';
export const badgeClass = 'min-w-6 rounded-full bg-rose-600 px-2 py-0.5 text-center text-xs font-semibold text-white';

export function conversationItemClass(isActive: boolean, isUnread: boolean) {
  return `${itemClass} ${isActive ? activeItemClass : isUnread ? unreadItemClass : inactiveItemClass}`;
}

export function conversationTitleClass(isUnread: boolean) {
  return `${titleClass} ${isUnread ? unreadTitleClass : ''}`;
}
