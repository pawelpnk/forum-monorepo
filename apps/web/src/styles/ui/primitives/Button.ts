export const baseClass = `inline-flex cursor-pointer items-center justify-center rounded-xl font-medium
  transition disabled:cursor-not-allowed disabled:opacity-60`;

export const variantClasses = {
  primary: `bg-zinc-950 text-zinc-100 hover:bg-black dark:bg-zinc-100 
    dark:text-zinc-950 dark:hover:bg-white`,
  secondary: `border border-zinc-300 bg-white text-zinc-900 hover:bg-zinc-50 
    dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800`,
} as const;

export const sizeClasses = {
  md: 'px-4 py-2.5 text-sm',
  sm: 'px-3 py-2 text-sm',
} as const;
