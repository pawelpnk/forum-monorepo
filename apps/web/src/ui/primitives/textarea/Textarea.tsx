import { forwardRef } from 'react';
import type { TextareaHTMLAttributes } from 'react';
import { joinClasses } from '../../../helpers/joinClasses';

type Props = TextareaHTMLAttributes<HTMLTextAreaElement>;

const baseClass = `block w-full min-h-[120px] resize-y rounded-xl border border-zinc-300 bg-white px-3 py-2.5 
  text-sm text-zinc-900 outline-none transition placeholder:text-zinc-500 focus:border-zinc-400 
  dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-600 
  disabled:cursor-not-allowed disabled:opacity-60`;

export const Textarea = forwardRef<HTMLTextAreaElement, Props>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={joinClasses(baseClass, className)}
      {...props}
    />
  ),
);

Textarea.displayName = 'Textarea';
