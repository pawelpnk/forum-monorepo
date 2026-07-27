import type { HTMLAttributes } from 'react';
import { joinClasses } from '../../../helpers/joinClasses';
import { baseClass } from '../../../styles/ui/primitives/Card';

type Props = HTMLAttributes<HTMLDivElement>;

export function Card({ className, ...props }: Props) {
  return <div className={joinClasses(baseClass, className)} {...props} />;
}
