import type { UserRole } from '@forum/shared';
import { joinClasses } from '../../helpers/joinClasses';

type AvatarUser = {
  username?: string | null;
  avatar_url?: string | null;
  role?: UserRole;
};

type Props = {
  user: AvatarUser | null;
  size: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
};

const baseClass =
  'inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-zinc-200 font-semibold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300';
const imageClass = 'h-full w-full object-cover';
const xsClass = 'h-6 w-6 text-[10px]';
const smClass = 'h-8 w-8 text-xs';
const mdClass = 'h-10 w-10 text-sm';
const lgClass = 'h-16 w-16 text-xl';

const sizeClasses: Record<Props['size'], string> = {
  xs: xsClass,
  sm: smClass,
  md: mdClass,
  lg: lgClass,
};

export function Avatar({ user, size, className }: Props) {
  const initial = user?.username?.trim().charAt(0).toUpperCase() || '?';
  const avatarUrl = user?.avatar_url ?? null;

  return (
    <span className={joinClasses(baseClass, sizeClasses[size], className)}>
      {avatarUrl ? (
        <img
          src={avatarUrl}
          alt={`${user?.username ?? 'User'} avatar`}
          className={imageClass}
        />
      ) : (
        initial
      )}
    </span>
  );
}
