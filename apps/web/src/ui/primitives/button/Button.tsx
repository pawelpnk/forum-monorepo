import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'secondary';
type Size = 'md' | 'sm';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  variant?: Variant;
  size?: Size;
};

const baseClass =
  `inline-flex items-center justify-center rounded-xl font-medium 
  transition disabled:cursor-not-allowed disabled:opacity-60`;

const variantClasses: Record<Variant, string> = {
  primary:
    `bg-zinc-950 text-zinc-100 hover:bg-black dark:bg-zinc-100 
    dark:text-zinc-950 dark:hover:bg-white`,
  secondary:
    `border border-zinc-300 bg-white text-zinc-900 hover:bg-zinc-50 
    dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800`,
};

const sizeClasses: Record<Size, string> = {
  md: 'px-4 py-2.5 text-sm',
  sm: 'px-3 py-2 text-sm',
};

function joinClasses(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
}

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
