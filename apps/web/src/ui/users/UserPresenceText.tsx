import { formatLastSeen } from '../../utils/users/formatLastSeen';
import { textClass } from '../../styles/ui/users/UserPresenceText';

type Props = {
  online: boolean;
  lastSeenAt: string | null;
};

const ONLINE_LABEL = 'Online';

export function UserPresenceText({ online, lastSeenAt }: Props) {
  return (
    <p className={textClass}>
      {online ? ONLINE_LABEL : formatLastSeen(lastSeenAt)}
    </p>
  );
}
