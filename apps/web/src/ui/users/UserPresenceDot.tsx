import { joinClasses } from '../../helpers/joinClasses';
import {
  baseClass,
  onlineClass,
  offlineClass,
  sizeClasses,
} from '../../styles/ui/users/UserPresenceDot';

type Props = {
  online: boolean;
  size?: 'sm' | 'md';
};

const ONLINE_LABEL = 'Online';
const OFFLINE_LABEL = 'Offline';

export function UserPresenceDot({ online, size = 'sm' }: Props) {
  const presenceLabel = online ? ONLINE_LABEL : OFFLINE_LABEL;

  return (
    <span
      className={joinClasses(
        baseClass,
        sizeClasses[size],
        online ? onlineClass : offlineClass,
      )}
      aria-label={presenceLabel}
      role="img"
    />
  );
}
