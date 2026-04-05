import type { HTMLAttributes } from 'react';

type Props = HTMLAttributes<HTMLDivElement>;

const baseClass =
  'rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70';

function joinClasses(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
}

export function Card({ className, ...props }: Props) {
  return <div className={joinClasses(baseClass, className)} {...props} />;
}
