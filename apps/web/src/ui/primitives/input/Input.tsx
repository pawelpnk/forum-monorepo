import type { InputHTMLAttributes } from 'react';

type Props = InputHTMLAttributes<HTMLInputElement>;

const baseClass =
  `block w-full rounded-xl border border-zinc-300 bg-white px-3 py-2.5 text-zinc-900 outline-none 
  transition placeholder:text-zinc-500 focus:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 
  dark:text-zinc-100 dark:focus:border-zinc-600 disabled:cursor-not-allowed disabled:opacity-60`;

function joinClasses(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
}

export function Input({ className, type = 'text', ...props }: Props) {
  return (
    <input
      type={type}
      className={joinClasses(baseClass, className)}
      {...props}
    />
  );
}
