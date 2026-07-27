import type { InputHTMLAttributes } from 'react';
import { joinClasses } from '../../../helpers/joinClasses';
import { baseClass } from '../../../styles/ui/primitives/Input';

type Props = InputHTMLAttributes<HTMLInputElement>;

export function Input({ className, type = 'text', ...props }: Props) {
  return (
    <input
      type={type}
      className={joinClasses(baseClass, className)}
      {...props}
    />
  );
}
