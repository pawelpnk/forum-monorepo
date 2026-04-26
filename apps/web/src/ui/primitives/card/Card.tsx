import type { HTMLAttributes } from 'react';
import { joinClasses } from '../../../helpers/joinClasses';

type Props = HTMLAttributes<HTMLDivElement>;

const baseClass =
  'rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70';

export function Card({ className, ...props }: Props) {
  return <div className={joinClasses(baseClass, className)} {...props} />;
}
