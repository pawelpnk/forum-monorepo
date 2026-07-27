import type { UserRole } from '@forum/shared';
import { joinClasses } from '../../helpers/joinClasses';
import {
  baseClass,
  imageClass,
  sizeClasses,
} from '../../styles/ui/media/Avatar';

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

const UNKNOWN_AVATAR_INITIAL = '?';
const USER_AVATAR_FALLBACK_LABEL = 'User';

export function Avatar({ user, size, className }: Props) {
  const initial =
    user?.username?.trim().charAt(0).toUpperCase() || UNKNOWN_AVATAR_INITIAL;
  const avatarUrl = user?.avatar_url ?? null;
  const avatarAlt = `${user?.username ?? USER_AVATAR_FALLBACK_LABEL} avatar`;

  return (
    <span className={joinClasses(baseClass, sizeClasses[size], className)}>
      {avatarUrl ? (
        <img src={avatarUrl} alt={avatarAlt} className={imageClass} />
      ) : (
        initial
      )}
    </span>
  );
}
