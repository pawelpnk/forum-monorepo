export const rowBaseClass = 'flex w-full gap-2';
export const mineRowClass = 'justify-end';
export const otherRowClass = 'justify-start';
export const avatarWrapperClass = 'self-end';
export const bubbleBaseClass = 'max-w-[88%] rounded-2xl px-3 py-2.5 sm:max-w-[78%] sm:px-4 sm:py-3';
export const mineBubbleClass = 'bg-zinc-950 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-950';
export const otherBubbleClass = `
  border border-zinc-200 bg-white text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100
`;
export const authorClass = 'mb-1 flex items-center gap-1.5 text-xs font-semibold opacity-80';
export const bodyClass = 'whitespace-pre-wrap break-words text-sm leading-6';
export const metaClass = 'mt-2 text-xs opacity-70';
export const actionsClass = 'mt-2 flex items-center gap-1.5';
export const heartClusterClass = 'relative inline-flex h-6 min-w-6 items-center justify-center';
export const iconButtonClass = `inline-flex h-6 min-w-6 items-center justify-center rounded-full border border-zinc-300 
  bg-white px-1.5 text-xs leading-none text-zinc-600 transition hover:bg-zinc-50 disabled:cursor-not-allowed 
  disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-900`;
export const activeIconButtonClass = `
  border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-200
`;
export const staticHeartClass = `${iconButtonClass} ${activeIconButtonClass} pointer-events-none`;
export const countButtonClass = `absolute -right-1.5 -bottom-1 z-10 inline-flex h-3 min-w-3 items-center justify-center 
  rounded-full bg-rose-600 px-0.5 text-[10px] font-semibold leading-none text-white shadow-sm 
  ring-1 ring-white hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-400 dark:ring-zinc-900`;
export const seenButtonClass = `${iconButtonClass} px-2`;
export const detailsClass = `
  mt-2 rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950
  dark:text-zinc-400
`;
export const detailsTitleClass = 'font-semibold text-zinc-800 dark:text-zinc-200';
export const detailsListClass = 'mt-1';
export const unreadDetailsClass = 'mt-2';
