import { joinClasses } from '../../helpers/joinClasses';

type Props = {
  online: boolean;
  size?: 'sm' | 'md';
};

const baseClass = 'inline-flex shrink-0 rounded-full ring-2 ring-white';
const onlineClass = 'bg-emerald-500';
const offlineClass = 'bg-zinc-400 dark:bg-zinc-600';
const sizeClasses: Record<NonNullable<Props['size']>, string> = {
  sm: 'h-2 w-2',
  md: 'h-2.5 w-2.5',
};

export function UserPresenceDot({ online, size = 'sm' }: Props) {
  return (
    <span
      className={joinClasses(
        baseClass,
        sizeClasses[size],
        online ? onlineClass : offlineClass,
      )}
      aria-label={online ? 'Online' : 'Offline'}
      role="img"
    />
  );
}
