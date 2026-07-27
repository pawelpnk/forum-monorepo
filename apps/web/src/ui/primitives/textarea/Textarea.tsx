import { forwardRef } from 'react';
import type { TextareaHTMLAttributes } from 'react';
import { joinClasses } from '../../../helpers/joinClasses';
import { baseClass } from '../../../styles/ui/primitives/Textarea';

type Props = TextareaHTMLAttributes<HTMLTextAreaElement>;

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
