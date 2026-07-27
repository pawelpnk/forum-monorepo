import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { joinClasses } from '../../../helpers/joinClasses';
import {
  baseClass,
  variantClasses,
  sizeClasses,
} from '../../../styles/ui/primitives/Button';

type Variant = keyof typeof variantClasses;
type Size = keyof typeof sizeClasses;

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  variant?: Variant;
  size?: Size;
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className,
  type = 'button',
  ...props
}: Props) {
  const classes = joinClasses(
    baseClass,
    variantClasses[variant],
    sizeClasses[size],
    className,
  );

  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  );
}
